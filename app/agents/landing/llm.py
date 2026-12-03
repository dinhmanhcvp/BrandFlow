"""Gọi LLM có cấu trúc: Gemini thật cho máy chủ, FakeLLM cho test."""
import json
import os
from typing import Protocol, TypeVar

from pydantic import BaseModel, ValidationError

T = TypeVar("T", bound=BaseModel)


class StructuredLLM(Protocol):
  def call(self, system: str, user: str, schema: type[T]) -> T: ...


class GeminiStructured:
  """Gọi Gemini ở chế độ JSON rồi tự kiểm bằng pydantic.
  Không dùng with_structured_output: langchain-google-genai 1.x không đổi được schema lồng (list[Model]) của pydantic v2, lỗi ngay trước khi gọi mạng."""

  def __init__(self, model: str | None = None, temperature: float = 0.4, timeout: float = 60.0):
    import google.generativeai as genai  # import ở đây để chạy test không cần SDK
    genai.configure(api_key=os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"))
    self.genai, self.model, self.temperature, self.timeout = genai, model or os.getenv("LANDING_LLM_MODEL", "gemini-2.5-flash"), temperature, timeout

  def call(self, system: str, user: str, schema: type[T]) -> T:
    instruction = f"{system}\n\nChỉ trả về một đối tượng JSON đúng JSON Schema sau, không kèm chữ nào khác. Trích dẫn trong câu chữ dùng ngoặc kép cong “ ” (không dùng \" thẳng) để JSON không vỡ:\n{json.dumps(schema.model_json_schema(), ensure_ascii=False)}"
    m = self.genai.GenerativeModel(self.model, system_instruction=instruction, generation_config={"response_mime_type": "application/json", "temperature": self.temperature})
    prompt = user
    for attempt in range(2):  # sai cấu trúc thì gọi lại một lần kèm lỗi
      text = m.generate_content(prompt, request_options={"timeout": self.timeout}).text
      try:
        # strict=False: Gemini đôi khi để xuống dòng thật trong chuỗi (câu nhiều dòng), JSON chặt sẽ từ chối
        return schema.model_validate(json.loads(text, strict=False))
      except (json.JSONDecodeError, ValidationError) as e:
        if attempt:
          # chỉ vị trí và loại lỗi, không lộ nội dung
          where = "; ".join(f"{'.'.join(map(str, x['loc']))} ({x['type']})" for x in e.errors()[:3]) if isinstance(e, ValidationError) else f"JSON hỏng ở ký tự {e.pos}: {e.msg}"
          raise ValueError(f"Gemini không trả dữ liệu đúng cấu trúc — {where}") from e
        prompt = f"{user}\n\nLần trước JSON chưa đúng schema, sửa các lỗi sau rồi trả lại toàn bộ JSON:\n{e}"


class FakeLLM:
  """Trả lần lượt các kết quả dựng sẵn theo schema; gặp Exception thì ném ra."""

  def __init__(self, answers: dict[type, list]):
    self.answers = {k: list(v) for k, v in answers.items()}
    self.calls: dict[type, int] = {}
    self.prompts: list[str] = []

  def call(self, system: str, user: str, schema: type[T]) -> T:
    self.calls[schema] = self.calls.get(schema, 0) + 1
    self.prompts.append(user)
    queue = self.answers.get(schema) or []
    if not queue:
      raise AssertionError(f"FakeLLM hết câu trả lời cho {schema.__name__}")
    out = queue.pop(0) if len(queue) > 1 else queue[0]  # phần tử cuối dùng lại cho các lần gọi sau
    if isinstance(out, Exception):
      raise out
    return out
