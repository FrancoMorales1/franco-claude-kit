# Preset python-uv

- **uv** para todo: `uv init`, `uv add`, `uv run`. Python fijado en `.python-version`. Layout `src/<paquete>/`.
- **Ruff** (lint + formato, reglas `E,F,I,B,UP,SIM,RUF`) y **Pyright** en modo `standard` o `strict`.
- **pytest** (+ `pytest-cov`); integración contra servicios reales de test (base en contenedor o esquema efímero).
- **pydantic** para validar entradas en el borde y la configuración (`pydantic-settings`).
- Errores: excepciones de dominio propias (`class DomainError(Exception)` y subclases); el borde (CLI/HTTP) las traduce.
- HTTP: FastAPI si hace falta API (con modelos pydantic de request/response).
- `pre-commit` con ruff + ruff-format; CI con `uv run ruff check . && uv run ruff format --check . && uv run pyright && uv run pytest`.
- `verify:fast` = `uv run ruff check . && uv run pyright`.
