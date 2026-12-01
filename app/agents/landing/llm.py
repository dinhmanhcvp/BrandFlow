"""Gọi LLM có cấu trúc: Gemini thật cho máy chủ, FakeLLM cho test."""
import os
from typing import Protocol, TypeVar

from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


class StructuredLLM(Protocol):
  def call(self, system: str, user: str, schema: type[T]) -> T: ...


class GeminiStructured:
  def __init__(self, model: str | None = None, temperature: float = 0.4, timeout: float = 60.0):
    # import ở đây để chạy test không cần langchain
    from langchain_google_genai import ChatGoogleGenerativeAI
    self.llm = ChatGoogleGenerativeAI(model=model or os.getenv("LANDING_LLM_MODEL", "gemini-2.5-flash"), temperature=temperature, timeout=timeout, max_retries=1)

  def call(self, system: str, user: str, schema: type[T]) -> T:
    out = self.llm.with_structured_output(schema).invoke([("system", system), ("human", user)])
    if out is None:
      raise ValueError("Gemini không trả dữ liệu đúng cấu trúc")
    return out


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
