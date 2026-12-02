"""API Landing Studio: dựng landing page từ Brand DNA. Không lưu gì trên máy chủ; client gửi phần cần thiết ở mỗi lần gọi."""
from functools import lru_cache

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from loguru import logger
from pydantic import BaseModel, Field

from app.agents.landing.assembler import assemble
from app.agents.landing.library import load_library
from app.agents.landing.pipeline import LandingPipeline
from app.agents.landing.schemas import BuildEvent, ChapterSpec, DecisionMap, DesignSystem, Direction, DnaBrief, QaIssue, VisualGenome
from app.api.auth_routes import get_current_user

router = APIRouter(prefix="/api/v1/landing", tags=["Landing Studio"])
BUSY = "Trợ lý chưa trả lời được lúc này, bạn thử lại sau ít phút nhé."


@lru_cache(maxsize=1)
def get_pipeline() -> LandingPipeline:
  from app.agents.landing.llm import GeminiStructured
  return LandingPipeline(GeminiStructured(), load_library())


class BriefIn(BaseModel):
  dna: dict


class DirectionsIn(BaseModel):
  brief: DnaBrief
  decisions: DecisionMap
  genome: VisualGenome | None = None


class ImagePlanIn(BaseModel):
  brief: DnaBrief
  direction: Direction


class BuildIn(BaseModel):
  brief: DnaBrief
  decisions: DecisionMap
  direction: Direction
  image_slots: list[str] = Field(default_factory=list)
  genome: VisualGenome | None = None  # thiếu (client cũ) thì pipeline tự suy từ DNA


class ChapterIn(BaseModel):
  brief: DnaBrief
  system: DesignSystem
  direction: Direction
  chapter_id: str
  issues: list[QaIssue] = Field(default_factory=list)


class AssembleIn(BaseModel):
  brief: DnaBrief
  system: DesignSystem
  chapters: list[ChapterSpec]


def _llm(fn, *args):
  try:
    return fn(*args)
  except HTTPException:
    raise
  except Exception as e:  # lỗi Gemini/hết giờ: báo dễ hiểu, không lộ chi tiết nội bộ
    logger.exception("landing: gọi trợ lý thất bại")
    raise HTTPException(status_code=502, detail=BUSY) from e


@router.post("/brief")
def brief(body: BriefIn, user_id: str = Depends(get_current_user), pipe: LandingPipeline = Depends(get_pipeline)):
  b, dm, genome = _llm(pipe.brief, body.dna)
  return {"brief": b, "decisions": dm, "genome": genome}


@router.post("/directions")
def directions(body: DirectionsIn, user_id: str = Depends(get_current_user), pipe: LandingPipeline = Depends(get_pipeline)):
  return {"directions": _llm(pipe.directions, body.brief, body.decisions, body.genome)}


@router.post("/image-plan")
def image_plan(body: ImagePlanIn, user_id: str = Depends(get_current_user), pipe: LandingPipeline = Depends(get_pipeline)):
  return _llm(pipe.image_plan, body.brief, body.direction)


@router.post("/build")
def build(body: BuildIn, user_id: str = Depends(get_current_user), pipe: LandingPipeline = Depends(get_pipeline)):
  def stream():
    t = 0.0
    try:
      for e in pipe.build(body.brief, body.decisions, body.direction, body.image_slots, body.genome):
        t = e.t
        yield f"data: {e.model_dump_json()}\n\n"
    except Exception as e:
      logger.exception("landing: build dừng giữa chừng")
      err = BuildEvent(type="error", status="fail", title="Trợ lý chưa dựng xong chương này", detail=str(e)[:160] or BUSY, t=t)
      yield f"data: {err.model_dump_json()}\n\n"
  return StreamingResponse(stream(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


@router.post("/chapter")
def chapter(body: ChapterIn, user_id: str = Depends(get_current_user), pipe: LandingPipeline = Depends(get_pipeline)):
  if not any(c.id == body.chapter_id for c in body.direction.chapters):
    raise HTTPException(status_code=404, detail="Không có chương này trong hướng đã chọn")
  spec, html = _llm(pipe.regenerate_chapter, body.brief, body.system, body.direction, body.chapter_id, body.issues)
  return {"spec": spec, "html": html}


@router.post("/assemble")
def assemble_page(body: AssembleIn, user_id: str = Depends(get_current_user)):
  return {"html": assemble(body.brief, body.system, body.chapters, load_library())}

