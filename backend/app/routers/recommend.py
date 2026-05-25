from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import APIRouter, Depends

from app.database import get_db
from app.ml.state import ml_models
from app.models.profession import Profession
from app.models.questionnaire import QuestionOption
from app.schemas.recommend import Answer, RecommendRequest, RecommendResponse, ProfessionMatch

router = APIRouter(prefix="/recommend", tags=["Рекомендации"])

TRAIT_TO_PROFESSION = {
    "Frontend": "Frontend-разработчик",
    "Backend": "Backend-разработчик",
    "Fullstack": "Fullstack-разработчик",
    "Data Analyst": "Аналитик данных",
    "ML": "ML-разработчик",
    "Android": "Android-разработчик",
    "iOS": "iOS-разработчик",
    "UI/UX": "UI/UX дизайнер",
    "QA": "QA-инженер",
    "DevOps": "DevOps-инженер",
}

TEXT_KEYWORDS = {
    "Frontend-разработчик": ("frontend", "интерфейс", "react", "сайт", "верст"),
    "Backend-разработчик": ("backend", "сервер", "api", "python", "баз"),
    "Fullstack-разработчик": ("fullstack", "полный цикл", "веб"),
    "Аналитик данных": ("аналит", "данн", "дашборд", "sql", "график"),
    "ML-разработчик": ("machine learning", "ml", "нейрон", "модель", "ии"),
    "Android-разработчик": ("android", "kotlin", "мобильн"),
    "iOS-разработчик": ("ios", "swift", "apple"),
    "UI/UX дизайнер": ("ui", "ux", "дизайн", "figma", "прототип"),
    "QA-инженер": ("qa", "тест", "качество", "баг"),
    "DevOps-инженер": ("devops", "docker", "deploy", "инфраструкт", "linux"),
}


async def compute_trait_scores(answers: list[Answer], db: AsyncSession) -> dict[str, float]:
    option_ids = [option_id for answer in answers for option_id in answer.option_ids]
    if not option_ids:
        return {}

    result = await db.execute(
        select(QuestionOption.trait).where(QuestionOption.id.in_(option_ids))
    )
    scores: dict[str, float] = {}
    for trait_string in result.scalars().all():
        for component in (trait_string or "").split(";"):
            if ":" not in component:
                continue
            trait_name, weight_string = component.split(":", 1)
            try:
                profession_name = TRAIT_TO_PROFESSION.get(trait_name.strip())
                if profession_name:
                    scores[profession_name] = scores.get(profession_name, 0.0) + float(
                        weight_string
                    )
            except ValueError:
                continue
    return scores


def add_text_boost(scores: dict[str, float], free_text: str) -> None:
    text = free_text.casefold()
    for profession_name, keywords in TEXT_KEYWORDS.items():
        matched = sum(keyword in text for keyword in keywords)
        if matched:
            scores[profession_name] = scores.get(profession_name, 0.0) + min(
                matched * 0.35, 1.0
            )


def _weighted_fallback_matches(
    professions: list[Profession],
    scores: dict[str, float],
) -> list[ProfessionMatch]:
    # A small baseline keeps a stable top three even when text has no keywords.
    ranked = sorted(
        ((profession.name, scores.get(profession.name, 0.0) + 0.01) for profession in professions),
        key=lambda item: (-item[1], item[0]),
    )[:3]
    total_score = sum(score for _, score in ranked)
    return [
        ProfessionMatch(name=name, confidence=round(score / total_score, 3))
        for name, score in ranked
    ]


def _repair_legacy_name(name: str) -> str:
    """Repair legacy labels saved after a UTF-8/Latin-1 decode mix-up."""
    try:
        return name.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return name


def _ml_trait_profile(scores: dict[str, float]) -> dict[str, float] | None:
    total = sum(scores.values())
    if total <= 0:
        return None

    normalized: dict[str, float] = {}
    for name, score in scores.items():
        value = score / total
        normalized[name] = value
        try:
            normalized[name.encode("utf-8").decode("latin-1")] = value
        except UnicodeDecodeError:
            pass
    return normalized


def _ml_matches_or_none(
    request: RecommendRequest,
    trait_scores: dict[str, float],
    professions: list[Profession],
    fallback_matches: list[ProfessionMatch],
) -> list[ProfessionMatch] | None:
    if not ml_models.is_ready or ml_models.recommender is None:
        return None

    try:
        result = ml_models.recommender.get_result(
            user_text=request.free_text,
            trait_scores=_ml_trait_profile(trait_scores),
        )
        if result.status != "accepted":
            return None

        valid_names = {profession.name for profession in professions}
        ml_scores: dict[str, float] = {}
        for match in result.professions:
            name = _repair_legacy_name(match["name"])
            if name in valid_names:
                confidence = min(max(float(match["confidence"]), 0.0), 1.0)
                ml_scores[name] = max(ml_scores.get(name, 0.0), confidence)

        if not ml_scores:
            return None

        names = [
            name for name, _ in sorted(ml_scores.items(), key=lambda item: -item[1])
        ]
        names.extend(match.name for match in fallback_matches if match.name not in names)
        fallback_by_name = {match.name: match.confidence for match in fallback_matches}
        return [
            ProfessionMatch(
                name=name,
                confidence=round(
                    ml_scores[name] if name in ml_scores else fallback_by_name[name],
                    3,
                ),
            )
            for name in names[:3]
        ]
    except Exception as exc:
        print(f"ML inference unavailable; using weighted fallback: {type(exc).__name__}")
        return None


@router.post("/", response_model=RecommendResponse)
async def recommend_professions(
    request: RecommendRequest,
    db: AsyncSession = Depends(get_db),
) -> RecommendResponse:
    """Return top-three recommendations; optional ML can refine safe fallback results."""
    trait_scores = await compute_trait_scores(request.answers, db)
    fallback_scores = dict(trait_scores)
    add_text_boost(fallback_scores, request.free_text)

    result = await db.execute(select(Profession).order_by(Profession.id))
    professions = result.scalars().all()
    if not professions:
        return RecommendResponse(status="accepted", professions=[])

    fallback_matches = _weighted_fallback_matches(professions, fallback_scores)
    matches = _ml_matches_or_none(request, trait_scores, professions, fallback_matches)

    return RecommendResponse(
        status="accepted",
        reason=None,
        professions=matches or fallback_matches,
    )
