from app.agents.planner.industry_models import detect_company_size, get_recommended_models, normalize_industry


def test_vietnamese_decimal_comma_revenue():
    assert detect_company_size({}, {"doanh_thu": "2,5 tỷ/năm"}) == "small"
    assert detect_company_size({}, {"doanh_thu": "2.5 tỷ/năm"}) == "small"
    assert detect_company_size({}, {"revenue": "1,000,000,000"}) == "small"


def test_tea_household_maps_to_agri():
    assert normalize_industry("Nông sản — Hộ kinh doanh chè Tân Cương") == "Agri"
    assert normalize_industry("Quán cơm gia đình") == "F&B"
    assert get_recommended_models("Agri", "micro")["industry_display"] == "Nông sản & Đặc sản vùng"
