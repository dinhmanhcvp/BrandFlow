"""Sinh hồ sơ mô phỏng hộ chè "Chè Đồi Nắng" (docs/CheDoiNang_BrandeaAI.docx) — bản tương đương
BepNhaMoc_BrandFlow.docx cho thị trường Thái Nguyên. Số liệu khớp frontend/src/mocks/cheDoiNangProfile.ts.

Chạy: python scripts/build_che_doi_nang_docx.py
"""
from pathlib import Path
import shutil

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor, Inches

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "CheDoiNang_BrandeaAI.docx"
COPIES = [ROOT / "frontend" / "public" / "docs" / "CheDoiNang_BrandeaAI.docx", ROOT / "frontend" / "public" / "CheDoiNang_BrandeaAI.docx"]

TEA, ROW_ALT, NOTE = "1E4D2B", "F6F1E4", "FBF3DC"

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Inches(8.5), Inches(11)
sec.left_margin = sec.right_margin = Inches(0.75)
st = doc.styles["Normal"]
st.font.name, st.font.size = "Times New Roman", Pt(12)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
for s in ("Heading 2", "List Paragraph"):
  doc.styles[s].font.name = "Times New Roman"
doc.styles["Heading 2"].font.size = Pt(12)
doc.styles["Heading 2"].font.color.rgb = RGBColor(0x1E, 0x4D, 0x2B)


def shade(cell, fill):
  tcPr = cell._tc.get_or_add_tcPr()
  shd = OxmlElement("w:shd")
  shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), fill)
  tcPr.append(shd)


def p(text="", bold=False, center=False, size=12, color=None):
  para = doc.add_paragraph()
  run = para.add_run(text)
  run.bold, run.font.size = bold, Pt(size)
  if color: run.font.color.rgb = RGBColor.from_string(color)
  if center: para.alignment = WD_ALIGN_PARAGRAPH.CENTER
  return para


def chapter(text):
  p(text, bold=True, size=14, color=TEA)


def h2(text):
  doc.add_heading(text, level=2)


def bullets(items):
  for it in items:
    doc.add_paragraph(it, style="List Bullet")


def table(header, rows):
  t = doc.add_table(rows=1, cols=len(header))
  t.style = "Table Grid"
  for i, h in enumerate(header):
    c = t.rows[0].cells[i]; c.text = ""
    r = c.paragraphs[0].add_run(h); r.bold = True; r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    shade(c, TEA)
  for ri, row in enumerate(rows):
    cells = t.add_row().cells
    for i, v in enumerate(row):
      cells[i].text = v
      shade(cells[i], ROW_ALT if ri % 2 == 0 else "FFFFFF")
  doc.add_paragraph()
  return t


def note(text):
  t = doc.add_table(rows=1, cols=1); t.style = "Table Grid"
  c = t.rows[0].cells[0]; c.text = text; shade(c, NOTE)
  doc.add_paragraph()


# ---------------- Bìa ----------------
p("HỒ SƠ MÔ PHỎNG HỘ KINH DOANH NÔNG SẢN\ndành cho dùng thử hệ thống", center=True)
p("Brandea AI", bold=True, center=True)
p("Thương hiệu mô phỏng: Chè Đồi Nắng", bold=True, center=True)
p("Hộ kinh doanh chè gia đình · Tân Cương, TP Thái Nguyên · 2,4 ha đồi + 11 hộ liên kết · 14 lao động", center=True)
p()
p("Mục Lục Nội Dung", bold=True)
for x in ["Tổng quan hộ kinh doanh", "Bối cảnh thị trường và cạnh tranh", "Chân dung hộ kinh doanh", "Brand Guidelines / Quy chuẩn thương hiệu",
          "Customer Personas / Chân dung khách hàng mục tiêu", "Historical Campaign Archive / Lịch sử chiến dịch",
          "Campaign Scenarios / Kịch bản chiến dịch dùng thử", "Bộ dữ liệu đầu vào khuyến nghị cho Brandea AI", "Tóm tắt cuối cùng"]:
  doc.add_paragraph(x, style="List Number")

# ---------------- 1 ----------------
chapter("1. Tổng Quan Hộ Kinh Doanh")
h2("1.1 Thông tin cơ bản")
table(["Thông tin", "Chi tiết"], [
  ["Tên thương hiệu", "Chè Đồi Nắng"],
  ["Loại hình", "Hộ kinh doanh cá thể — trồng, chế biến và bán chè"],
  ["Chủ hộ", "Ông Nguyễn Văn Thành (thế hệ thứ 2 làm chè), con gái phụ trách bán hàng online"],
  ["Địa chỉ", "Xóm Nam Đồng, xã Tân Cương, TP Thái Nguyên"],
  ["Năm đăng ký hộ kinh doanh", "2016 (gia đình làm chè từ những năm 1980)"],
  ["Vùng nguyên liệu", "2,4 ha đồi tự canh tác + búp tươi của 11 hộ liên kết (khoảng 4 ha)"],
  ["Cơ sở chế biến", "2 lò sao: 1 sao tay chảo gang, 1 máy sao quay; 1 phòng đóng gói"],
  ["Nhân sự", "6 lao động gia đình + 8 lao động thời vụ mùa hái"],
  ["Chứng nhận", "OCOP 3 sao (2024), đang làm hồ sơ lên 4 sao"],
])
h2("1.2 Sản phẩm chính")
table(["Dòng chè", "Đặc điểm", "Ghi chú"], [
  ["Chè móc câu đặc biệt", "Búp một tôm hai lá, sao tay, cánh xoăn nhỏ, nước vàng sánh", "Dòng chủ lực, biên cao nhất"],
  ["Chè búp Tân Cương", "Búp một tôm ba lá, sao máy kết hợp sao tay", "Bán chạy nhất, cả lẻ và sỉ"],
  ["Chè nõn tôm", "Chỉ lấy tôm non, sản lượng rất ít", "Bán theo hộp quà, đặt trước"],
  ["Hộp quà Tết", "2 lạng móc câu + chén sứ, hộp giấy có đai", "Mùa tháng 11 – tháng 1"],
  ["Chè túi lọc trộn hương", "Mua hương liệu ngoài, đóng túi lọc", "Bán chậm, biên thấp"],
])
h2("1.3 Bảng giá tham khảo")
table(["Sản phẩm", "Mức giá"], [
  ["Chè móc câu đặc biệt", "600.000 VND/kg"], ["Chè búp Tân Cương", "350.000 VND/kg"],
  ["Chè nõn tôm", "1.200.000 VND/kg"], ["Hộp quà Tết 2 lạng", "320.000 VND/hộp"],
  ["Giá bán sỉ cho thương lái (chè búp)", "230.000 – 260.000 VND/kg"], ["Vé trải nghiệm hái – sao – thử chè", "150.000 VND/người"],
])
h2("1.4 Kênh bán hàng và doanh thu ước tính")
table(["Kênh bán hàng", "Tỷ trọng doanh thu", "Ghi chú"], [
  ["Thương lái / mối buôn", "~52%", "Giá thấp hơn bán lẻ 20–30%, chè ra chợ không mang tên"],
  ["Khách quen gọi điện, Zalo", "~24%", "Đơn trung bình 1–2 kg, số khách ghi trong sổ tay"],
  ["Facebook cá nhân của chủ hộ", "~14%", "Đăng bài buổi tối khi rảnh"],
  ["Shopee (mở 2025)", "~6%", "112 đánh giá, 4,5 sao"],
  ["Khách ghé đồi", "~4%", "Chủ yếu cuối tuần mùa xuân và thu"],
])
note("Tổng doanh thu ước tính hàng tháng: 180 – 260 triệu VND (cao điểm tháng 11 – tháng 1). Doanh thu năm 2025 khoảng 2,5 tỷ VND. Biên lãi ròng khoảng 11%.")
h2("1.5 Mục tiêu kinh doanh")
p("Ngắn hạn (3–6 tháng)")
bullets(["Tăng tỷ trọng bán lẻ trực tiếp từ 48% lên 60%", "Dán tem QR truy xuất lên mọi túi chè", "Chốt 25 đơn quà Tết doanh nghiệp",
         "Tăng tỷ lệ khách mua lại trong 60 ngày từ 18% lên 35%", "Xây lịch đăng bài hằng tuần ổn định"])
p("Trung hạn (6–18 tháng)")
bullets(["Đưa danh sách khách quen vào Zalo OA, nhắc mua theo lứa chè", "Đặt tên và câu chuyện cho 3 dòng chè chủ lực",
         "Lên OCOP 4 sao", "Mở Ngày hội hái chè cuối tuần để lấp mùa chè hè"])
p("Dài hạn (2–3 năm)")
bullets(["Trở thành thương hiệu chè hộ gia đình được nhận diện ở Hà Nội, Hải Phòng, Bắc Ninh", "Giảm bán qua thương lái xuống dưới 35% sản lượng",
         "Liên kết thêm hộ trồng chè theo cùng quy chuẩn sao và truy xuất"])
h2("1.6 Vấn đề marketing hiện tại")
table(["Vấn đề", "Biểu hiện cụ thể"], [
  ["Mất tên khi bán qua thương lái", "Hơn nửa sản lượng ra chợ dưới tên chung \"chè Thái\""],
  ["Khách sợ chè tẩm màu, giả mác", "Khách online hỏi nhiều về nguồn gốc, ngại mua lần đầu"],
  ["Doanh thu dồn vào Tết", "45% doanh thu trong 10 tuần cuối năm; tháng 4–8 bán chậm"],
  ["Không có người làm marketing", "Đăng bài theo lúc rảnh, ảnh chụp vội, không đo lường"],
  ["Khách quen không được giữ", "Số điện thoại trong sổ tay; không ai nhắc khi túi chè sắp hết"],
  ["Bao bì đơn giản", "Túi nilon in chữ, chưa có tem, khó làm quà biếu"],
  ["Ba kênh ghi đơn ba nơi", "Zalo, Facebook, Shopee không chung một chỗ theo dõi"],
])

# ---------------- 2 ----------------
chapter("2. Bối Cảnh Thị Trường & Cạnh Tranh")
h2("2.1 Bối cảnh ngành chè")
p("Chè Thái Nguyên, đặc biệt vùng Tân Cương, có danh tiếng lâu đời. Tuy vậy phần lớn hộ chè nhỏ vẫn bán qua thương lái, sản phẩm ra thị trường dưới tên chung, trong khi người tiêu dùng ngày càng lo ngại chè tẩm màu và chè vùng khác gắn mác. Hộ nào chứng minh được nguồn gốc và kể được câu chuyện của mình sẽ bán được giá tốt hơn.")
p("Số liệu ngành dưới đây là số công bố của tỉnh (nguồn ghi cuối bảng), dùng làm bối cảnh thật cho kịch bản demo:", bold=True)
table(["Chỉ số ngành chè Thái Nguyên", "Giá trị"], [
  ["Diện tích chè (ước cuối 2025)", "~23.700 ha, hơn 18% diện tích chè cả nước"],
  ["Sản lượng búp tươi", "~280.000 tấn/năm, ~24% sản lượng cả nước"],
  ["Chè thành phẩm", "~55.000 tấn"],
  ["Giá trị ngành", "trên 14,8 nghìn tỷ đồng (2025)"],
  ["Mục tiêu 2030 (NQ 11-NQ/TU)", "~25 nghìn tỷ đồng, 24.500 ha, >300.000 tấn búp"],
  ["Sở hữu trí tuệ", "1 chỉ dẫn địa lý (Tân Cương, ~1.500 ha), 2 nhãn hiệu chứng nhận, 9 nhãn hiệu tập thể"],
  ["Di sản", "Tri thức trồng và chế biến chè Tân Cương: Di sản văn hóa phi vật thể quốc gia"],
  ["OCOP toàn tỉnh (6/2026)", "598 sản phẩm, trong đó chè chiếm đa số; 5 sản phẩm chè đạt 5 sao quốc gia"],
])
note("Nguồn: UBND và Sở NN&MT tỉnh Thái Nguyên qua Báo Chính phủ, VietnamPlus, Báo Thái Nguyên, Đại biểu Nhân dân, Nhân Dân. Chi tiết và đường dẫn: docs/ThaiNguyen_Tea_Research.md.")
p("Bốn vùng chè đặc sản (\"tứ đại danh trà\"): Tân Cương (đất tổ, giống chè về từ 1925–1926), La Bằng (chân dãy Tam Đảo), Trại Cài (xã Minh Lập) và Khe Cốc (vùng Phú Lương). Chè Đồi Nắng thuộc vùng Tân Cương.")
table(["Vụ", "Tháng (gần đúng)", "Đặc điểm", "Gợi ý marketing"], [
  ["Xuân", "2 – 4", "Búp đầu năm, được cho là ngon nhất", "Đặt trước \"chè xuân đầu lứa\" qua Zalo"],
  ["Hè", "5 – 8", "Sản lượng cao, giá thấp nhất", "Chè búp hằng ngày, tour trải nghiệm hái chè"],
  ["Thu", "9 – 10", "Hương đậm, lãi thuần cao", "Móc câu lứa thu, mở nhận đơn quà Tết từ tháng 10"],
  ["Đông", "11 – 1", "Lứa chờ lâu gấp rưỡi; nhu cầu cao nhất giáp Tết", "Chiến dịch quà Tết doanh nghiệp, giới hạn theo công suất lò"],
])
h2("2.2 Đối thủ cạnh tranh trực tiếp")
bullets(["Các hộ chè khác ở Tân Cương bán online qua Facebook và Shopee", "Cửa hàng chè ở chợ Thái và quanh TP Thái Nguyên",
         "Thương hiệu chè hộp của doanh nghiệp, hợp tác xã lớn", "Người bán chè \"Thái Nguyên\" không rõ nguồn gốc trên sàn thương mại điện tử"])
h2("2.3 Đối thủ cạnh tranh gián tiếp")
bullets(["Trà túi lọc công nghiệp, trà đóng chai", "Trà nhập khẩu, trà hoa, trà thảo mộc làm quà", "Giỏ quà Tết tổng hợp (bánh, rượu, hạt)", "Cà phê đặc sản trong nhóm quà biếu"])
h2("2.4 Xu hướng khách hàng")
bullets(["Người uống chè lâu năm trung thành khi đã tin một nhà", "Khách mua online quyết định dựa vào bằng chứng nguồn gốc và đánh giá",
         "Doanh nghiệp tìm quà Tết mang bản sắc địa phương, có câu chuyện", "Khách trẻ thích trải nghiệm tại vùng chè và chia sẻ lên mạng xã hội"])
h2("2.5 Cơ hội và thách thức")
table(["Chiều", "Cơ hội", "Thách thức"], [
  ["Thị trường", "Danh tiếng chè Tân Cương sẵn có", "Chè trôi nổi gắn mác làm giảm niềm tin"],
  ["Khách hàng", "Nhu cầu quà Tết doanh nghiệp tăng", "Khách mới ngại mua online lần đầu"],
  ["Kênh", "Zalo, TikTok Shop chi phí thấp", "Không có người làm nội dung chuyên trách"],
  ["Chính sách", "OCOP, hỗ trợ nâng giá trị sản phẩm chè của tỉnh", "Hồ sơ, tiêu chuẩn đòi hỏi thời gian"],
])

# ---------------- 3 ----------------
chapter("3. Chân Dung Hộ Kinh Doanh")
h2("3.1 Câu chuyện thương hiệu")
p("Gia đình ông Thành làm chè ở Tân Cương từ đời bố mẹ. Năm 2016 ông đăng ký hộ kinh doanh, mua máy sao quay và bắt đầu thu búp tươi của các hộ quanh xóm. Chè nhà được khách quen khen vì nước vàng sánh, vị chát dịu và hậu ngọt.")
p("Nhưng hơn nửa sản lượng vẫn đi qua thương lái. Khách quen gọi chè nhà là \"chè ông Thành\", không ai biết tên Chè Đồi Nắng. Năm 2025 con gái ông mở gian Shopee và trang Facebook, nhưng đăng bài theo lúc rảnh và không có kế hoạch.")
h2("3.2 Điểm khác biệt")
bullets(["Sao tay trên chảo gang, mẻ nhỏ 2–3 kg, vị ổn định từng lô", "Tự canh tác và kiểm soát búp tươi của hộ liên kết có tên trong sổ",
         "Ghi ngày sao, lứa hái trên từng túi", "Quen biết và nhớ khẩu vị từng khách quen"])
h2("3.3 Nguồn lực hiện tại")
table(["Vai trò", "Số lượng"], [
  ["Chủ hộ / sao chè chính", "1"], ["Vợ chủ hộ — đóng gói, kế toán", "1"], ["Con gái — bán hàng online", "1"],
  ["Người nhà phụ sao, hái", "3"], ["Lao động thời vụ mùa hái", "8"], ["Người làm marketing / thiết kế", "0"],
])
h2("3.4 Hạn chế vận hành")
table(["Hạn chế", "Mô tả cụ thể"], [
  ["Công suất sao tay", "Khoảng 6 kg chè móc câu khô mỗi ngày"], ["Phụ thuộc thời tiết", "Mưa dầm làm thiếu búp, chè kém chất lượng"],
  ["Đóng hộp cận Tết", "Thiếu người, dễ giao trễ đơn quà"], ["Ghi đơn thủ công", "Ba kênh ghi ba nơi, hay sót đơn"],
])
h2("3.5 Hạn chế marketing")
table(["Hạn chế", "Hiện trạng"], [
  ["Ngân sách", "6–10 triệu/tháng, chủ hộ duyệt từng khoản"], ["Nhân sự", "Không có người chuyên trách; con gái làm buổi tối"],
  ["Hình ảnh", "Ảnh điện thoại, ánh sáng kém, lẫn ảnh mạng"], ["Đo lường", "Không biết kênh nào ra đơn"],
  ["Dữ liệu khách", "Sổ tay và danh bạ điện thoại"],
])
h2("3.6 Các giả định quan trọng (cho mục đích dùng thử)")
note("Đây là hồ sơ hộ kinh doanh mô phỏng được xây dựng để dùng thử Brandea AI. Tên hộ, người và số liệu là giả định; địa danh là thật.")
bullets(["Hộ không có nguồn lực marketing lớn, không phải doanh nghiệp chè đã có thương hiệu",
         "Hệ thống không nên đề xuất chiến dịch tốn kém hay thuê KOL lớn",
         "Ưu tiên: chứng minh nguồn gốc, giữ khách quen, quà Tết doanh nghiệp, lịch nội dung đều đặn"])

# ---------------- 4 ----------------
chapter("4. Brand Guidelines / Quy Chuẩn Thương Hiệu")
h2("4.1 Tính cách thương hiệu")
note("Câu định vị giọng nói: \"Người làm chè mời khách ngồi uống một chén\" — mộc, chậm rãi, thật thà.")
table(["Tính cách CÓ", "Mức độ", "Tính cách KHÔNG"], [
  ["Mộc mạc (Authentic)", "✅ Cốt lõi", "Hào nhoáng, sang chảnh giả"], ["Am hiểu (Knowledgeable)", "✅ Cốt lõi", "Khoe khoang, lên lớp"],
  ["Ấm áp (Warm)", "✅ Quan trọng", "Lạnh lùng, công nghiệp"], ["Thật thà (Honest)", "✅ Bắt buộc", "Phóng đại, \"số 1\""],
])
h2("4.2 Giọng nói theo từng ngữ cảnh")
table(["Ngữ cảnh", "Cách viết"], [
  ["Nhật ký mẻ sao", "Kể như người làm chè: giờ sao, lứa hái, mẻ được bao nhiêu"], ["Bài sản phẩm", "Ngắn, có giá, lứa hái, ngày sao"],
  ["Tin nhắn khách quen", "Thân, gọi đúng tên, nhắc đơn lần trước"], ["Email quà Tết doanh nghiệp", "Lịch sự, rõ giá, hạn đặt, có hoá đơn"],
  ["Trả lời phàn nàn", "Nhận lỗi, hỏi mã lô trên tem, đổi hoặc hoàn tiền"],
])
h2("4.3 Ví dụ viết đúng và viết sai")
table(["✅ Viết như thế này", "❌ Không viết như thế này"], [
  ["\"Mẻ chè sao lúc 5 giờ sáng nay, lứa thu đồi phía nam.\"", "\"Chè Tân Cương ngon số 1 Việt Nam!\""],
  ["\"Quét mã trên túi để xem đồi và ngày sao.\"", "\"Cam kết 100% sạch tuyệt đối!\""],
  ["\"Nhắn Zalo để nhà gửi trong ngày.\"", "\"Mua ngay kẻo hết! Chỉ hôm nay!\""],
  ["\"Nước vàng sánh, chát dịu, hậu ngọt.\"", "\"Chè nhà khác toàn tẩm màu, chỉ nhà mình thật.\""],
])
h2("4.4 Từ khoá bị cấm hoàn toàn")
table(["Nhóm", "Các từ bị cấm", "Lý do"], [
  ["Phóng đại", "Số 1, ngon nhất, đặc sản số 1, tuyệt đỉnh", "Phá niềm tin; để khách tự nếm"],
  ["Áp lực giả", "Flash sale, chỉ hôm nay, sắp hết hàng", "Trái tính cách mộc, thật"],
  ["Chê đối thủ", "Chè nhà khác tẩm màu, chè vùng khác kém", "Gây mất thiện cảm, rủi ro pháp lý"],
  ["Cam kết tuyệt đối", "100% sạch, chữa bệnh, giảm cân", "Không chứng minh được"],
])
note("Quy tắc thay thế: thay vì \"ngon nhất\" → mô tả cụ thể vị chè, lứa hái, cách sao.")
h2("4.5 Cách viết CTA (kêu gọi hành động)")
bullets(["Mỗi bài chỉ một lời mời: nhắn Zalo, hoặc đặt qua link, hoặc ghé đồi", "Facebook → số Zalo; Zalo → reply \"1\" để đặt; Shopee → link gian hàng",
         "Không van xin: tránh \"ủng hộ nhà mình nhé\""])
h2("4.6 Quy tắc khuyến mãi")
bullets(["Tặng thêm giá trị trước khi giảm giá: tặng 1 lạng chè thử lứa mới, chén sứ", "Không giảm quá 15%", "Không xả hàng cận Tết",
         "Không chạy khuyến mãi trên sàn và Zalo cùng lúc cho cùng một sản phẩm"])
h2("4.7 Quy tắc phản hồi khách hàng")
table(["Kênh", "Mục tiêu thời gian phản hồi"], [["Zalo", "Trong 30 phút, 7h–21h"], ["Facebook", "Trong 2 giờ"], ["Shopee", "Trong 12 giờ"], ["Đánh giá xấu", "Trong 24 giờ"]])
p("Quy trình xử lý phàn nàn - 3 bước: xin lỗi không biện hộ → hỏi mã lô trên tem QR → đổi túi mới hoặc hoàn tiền.")
h2("4.8 Quy chuẩn hình ảnh")
table(["Màu", "Mã màu & Ứng dụng"], [
  ["Xanh đồi chè (chính)", "#1F7A3A — chữ chính, logo, thân hộp"], ["Lá non", "#A6CF3C — nền sáng trên hộp, biểu tượng"],
  ["Vàng đai hộp", "#D7A544 — đai hộp, nhãn giá"], ["Giấy gói", "#F6F1E4 — nền"], ["Đỏ ép kim", "#B3191F — tên nhà chè trên hộp"],
])
bullets(["Ảnh thật ở đồi, lò sao, chén chè — ánh sáng tự nhiên buổi sớm", "Font: Noto Serif cho tiêu đề, Be Vietnam Pro cho nội dung",
         "Tuyệt đối không dùng ảnh stock hay ảnh AI của chè và đồi chè", "Không phối đỏ – vàng chói, không chữ in hoa trắng trên nền tối"])
h2("4.9 Quy tắc theo mùa")
table(["Mùa", "Nội dung & sản phẩm", "Giọng"], [
  ["Chè xuân (T3–T4)", "Lứa đầu năm, mời đặt trước", "Tươi, háo hức"], ["Chè hè (T5–T7)", "Chè búp cho quán trà, Ngày hội hái chè", "Nhẹ, mát"],
  ["Chè thu (T8–T10)", "Lứa ngon nhất năm, nhật ký mẻ sao", "Tự hào, kỹ lưỡng"], ["Tết (T11–T1)", "Quà Tết doanh nghiệp, hộp quà", "Ấm, trang trọng"],
])
note("Quy tắc bất biến quanh năm: bài sản phẩm luôn ghi lứa hái và ngày sao; đăng nhật ký mẻ sao trước 9h sáng.")
h2("4.10 Các quy tắc cần lưu vào RAG memory của Brandea AI")
bullets(["Không dùng từ phóng đại: số 1, ngon nhất, đặc sản số 1", "Không chê chè nhà khác hay vùng chè khác", "Mỗi bài một lời mời duy nhất",
         "Bài sản phẩm luôn ghi lứa hái và ngày sao", "Không giảm giá quá 15%, không xả hàng cận Tết", "Không dùng ảnh stock hay ảnh AI của chè",
         "Phàn nàn xử lý 3 bước: xin lỗi → hỏi mã lô → đổi/hoàn tiền"])

# ---------------- 5 ----------------
chapter("5. Customer Personas / Chân Dung Khách Hàng")
note("Ba persona dưới đây phản ánh đúng động lực mua của khách Chè Đồi Nắng và được dùng xuyên suốt khi Brandea AI lập kế hoạch.")
PERSONAS = [
  ("5.1 Persona 1 — Bác Bình: Người Uống Chè Mỗi Sáng", [
    ["Tên persona", "Bác Bình - \"Người uống chè mỗi sáng\""], ["Tuổi / nghề", "62, cán bộ hưu trí"], ["Nơi sống", "Hải Phòng"],
    ["Thói quen", "Pha ấm chè lúc 5h30 mỗi sáng, 30 năm"], ["Mua", "4–6 kg/năm, mỗi lần 5 lạng – 1 kg"], ["Kênh", "Gọi điện, Zalo"],
    ["Nỗi lo", "Chè tẩm màu, chè vùng khác gắn mác Tân Cương"], ["Điều quyết định", "Vị ổn định, biết rõ ai sao, giao tận nhà"],
    ["Rủi ro", "Một lần nhận chè khác vị là đổi nhà"], ["Giá trị", "Khách đều đặn, giá trị vòng đời cao"],
    ["Nội dung phù hợp", "Nhật ký mẻ sao, nhắc lứa mới"], ["CTA", "Reply \"1\" để nhà gửi như lần trước"]]),
  ("5.2 Persona 2 — Chị Hương: Người Lo Quà Tết Công Ty", [
    ["Tên persona", "Chị Hương - \"Người lo quà Tết công ty\""], ["Tuổi / nghề", "38, kế toán trưởng"], ["Nơi làm", "Công ty 120 người ở Cầu Giấy, Hà Nội"],
    ["Nhiệm vụ", "Chọn 40–80 hộp quà Tết cho đối tác"], ["Ngân sách", "300.000 – 500.000đ/hộp"], ["Kênh", "Email, Zalo, LinkedIn"],
    ["Nỗi lo", "Quà trông rẻ, giao trễ, thiếu hoá đơn"], ["Điều quyết định", "Hộp đẹp, nguồn gốc rõ, in logo, đúng hẹn"],
    ["Rủi ro", "Giao trễ dịp Tết là mất khách cả năm sau"], ["Giá trị", "Đơn lớn nhất, đặt trước, có hoá đơn"],
    ["Nội dung phù hợp", "Catalogue quà Tết, hộp mẫu"], ["CTA", "Nhận 2 hộp mẫu nếm thử"]]),
  ("5.3 Persona 3 — Mai: Người Trẻ Tìm Trải Nghiệm", [
    ["Tên persona", "Mai - \"Người trẻ tìm trải nghiệm\""], ["Tuổi / nghề", "26, nhân viên văn phòng"], ["Nơi sống", "Hà Nội"],
    ["Thói quen", "Đi chơi cuối tuần, quay TikTok"], ["Mua", "Vé trải nghiệm + quà mang về"], ["Kênh", "TikTok, Instagram, Facebook"],
    ["Nỗi lo", "Không biết nhà nào đón khách tử tế"], ["Điều quyết định", "Trải nghiệm thật, ảnh đẹp, giá hợp lý"],
    ["Rủi ro", "Ít mua lại"], ["Giá trị", "Lan toả mạnh tới khách trẻ Hà Nội"],
    ["Nội dung phù hợp", "Video sương sớm, hái chè, sao chè"], ["CTA", "Đăng ký Ngày hội hái chè"]]),
]
for title, rows in PERSONAS:
  h2(title)
  table(["Thông tin", "Chi tiết"], rows)
  note(f"Cách Brandea AI dùng persona này: {rows[9][1]}. Nội dung ưu tiên: {rows[10][1].lower()}.")

# ---------------- 6 ----------------
chapter("6. Historical Campaign Archive / Lịch Sử Chiến Dịch")
note("Các chiến dịch dưới đây được ghi lại theo lời kể của chủ hộ; phần lớn không được đo lường.")
table(["Tên chiến dịch", "Mô tả & Kênh", "Kết quả & Bài học"], [
  ["Giảm 20% chè búp trên Shopee", "Tháng 6/2025, dịp sale sàn", "Bán thêm 40 kg nhưng lỗ sau phí sàn. Bài học: không giảm sâu"],
  ["Đăng bài Facebook cá nhân dịp Tết", "Tháng 12/2024, 10 bài trong 2 tuần", "Có 15 đơn quà; không lưu được khách. Bài học: cần Zalo OA"],
  ["Gửi chè biếu cho quán trà đá", "2024, 5 quán ở Hà Đông", "2 quán lấy mối 15 kg/tháng. Bài học: cho nếm thử hiệu quả"],
  ["Bán tại hội chợ OCOP tỉnh", "Tháng 9/2024, 3 ngày", "Bán 60 kg, xin được 80 số điện thoại nhưng không liên lạc lại"],
  ["Livestream bán chè", "Tháng 3/2025, 2 buổi", "Ít người xem, không có kịch bản. Bài học: cần nội dung trước"],
])
h2("6.1 Quy tắc rút ra từ lịch sử chiến dịch")
bullets(["Không giảm giá sâu trên sàn — lỗ sau phí", "Mọi số điện thoại khách phải vào một danh sách và được nhắc lại",
         "Cho nếm thử là cách chốt khách sỉ và doanh nghiệp tốt nhất", "Không mở kênh mới nếu không có người phụ trách"])

# ---------------- 7 ----------------
chapter("7. Campaign Scenarios / Kịch Bản Chiến Dịch Kiểm Thử")
h2("7.1 Chiến dịch Tết — \"Quà Tết có tên người làm chè\"")
note("Tóm tắt: nhắm 8 tuần trước Tết, bán hộp quà Tết cho doanh nghiệp ở Hà Nội và khách quen, chốt đơn in logo trước 15/12.")
table(["Thông tin", "Chi tiết"], [
  ["Tên chiến dịch", "\"Quà Tết có tên người làm chè\""], ["Thời gian", "15/10 – 10/12"], ["Đối tượng", "Chị Hương (doanh nghiệp), Bác Bình (khách quen)"],
  ["Sản phẩm", "Hộp quà 320k, 480k, 650k; in logo từ 30 hộp"], ["Ngân sách", "16 triệu VND"], ["Kênh", "Email, Zalo, LinkedIn, Facebook"],
])
p("Phân chia ngân sách", bold=True)
table(["Hạng mục", "Ngân sách"], [["Hộp mẫu cho 30 công ty", "4,5 triệu"], ["Catalogue và ảnh hộp quà", "3 triệu"], ["Quảng cáo Facebook/LinkedIn nhắm Hà Nội", "5 triệu"], ["Zalo OA nhắc khách quen", "1 triệu"], ["Dự phòng", "2,5 triệu"]])
p("Ràng buộc vận hành QUAN TRỌNG", bold=True)
table(["Ràng buộc", "Chi tiết"], [["Sản lượng", "Nõn tôm có hạn, chỉ nhận đặt trước"], ["Nhân sự", "Cần thêm 3 người đóng hộp từ 1/12"], ["Hạn in logo", "Chốt trước 15/12 để kịp in đai hộp"]])
p("KPI", bold=True)
table(["KPI", "Mục tiêu"], [["Đơn quà Tết doanh nghiệp", "25 đơn"], ["Tỷ lệ chốt sau hộp mẫu", "> 25%"], ["Khách quen đặt lại", "60 khách"], ["Giao đúng hẹn", "100%"]])

# ---------------- 8 ----------------
chapter("8. Bộ Dữ Liệu Đầu Vào Khuyến Nghị Cho Brandea AI")
table(["Module Brandea AI", "Dữ liệu cần nhập"], [
  ["Hồ sơ doanh nghiệp", "Tên: Chè Đồi Nắng | Loại hình: hộ kinh doanh chè | Địa chỉ: Tân Cương, Thái Nguyên"],
  ["Brand DNA", "Giá trị cốt lõi, tính cách, từ khoá cấm, bảng màu, font (chương 4)"],
  ["Khách hàng", "3 persona (chương 5)"], ["Ngân sách", "6–10 triệu/tháng, chủ hộ duyệt từng khoản"],
  ["Kho dữ liệu", "Sổ bán hàng 2025, danh sách khách quen, đơn Shopee"], ["Lịch mùa vụ", "Chè xuân, hè, thu, Tết (mục 4.9)"],
])
h2("8.1 Các điểm cần bổ sung")
note("Các thông tin sau chưa có trong tài liệu và cần hộ cung cấp thêm khi triển khai thật.")
bullets(["Sản lượng theo từng lứa và từng dòng chè", "Chi phí có khách của từng kênh", "Danh sách khách quen đã số hoá", "Giá thu mua búp tươi của hộ liên kết theo tháng"])

# ---------------- 9 ----------------
chapter("9. Tóm Tắt Cuối Cùng")
h2("9.1 Hộ kinh doanh này là ai?")
p("Chè Đồi Nắng là hộ chè gia đình 3 thế hệ ở Tân Cương, Thái Nguyên, có 2,4 ha đồi, 2 lò sao và 14 lao động, doanh thu khoảng 2,5 tỷ đồng/năm. Chè ngon và được khách quen tin, nhưng hơn nửa sản lượng vẫn bán qua thương lái và ra chợ không mang tên.")
h2("9.2 Vấn đề marketing chính")
bullets(["Mất tên và mất giá khi bán qua thương lái", "Khách online thiếu bằng chứng nguồn gốc", "Doanh thu dồn vào Tết",
         "Không có người làm marketing, không đo lường", "Khách quen không được giữ"])
h2("9.3 Brandea AI cần hỗ trợ điều gì?")
bullets(["Làm rõ định vị \"chè có tên, có đồi, có lò\"", "Tem QR truy xuất và nội dung nhật ký mẻ sao", "Kế hoạch theo mùa vụ với ngân sách 6–10 triệu/tháng",
         "Nhắc khách quen qua Zalo theo lứa chè", "Gói quà Tết doanh nghiệp"])
h2("9.4 Những điểm dùng để dùng thử hệ thống")
table(["Điểm dùng thử", "Mô tả"], [
  ["Tuân thủ Brand Guidelines", "Có nhớ và tránh từ khoá cấm, ghi lứa hái và ngày sao?"], ["Ngân sách", "Có giữ trong 6–10 triệu/tháng?"],
  ["Mùa vụ", "Có đề xuất đúng việc theo chè xuân, hè, thu, Tết?"], ["Vận hành", "Có tính công suất lò sao trước khi đẩy quảng cáo?"],
])
h2("9.5 Rủi ro khi chạy thử Brandea AI")
table(["Rủi ro", "Mô tả & Khuyến nghị"], [
  ["Đề xuất quá lý tưởng", "Thuê KOL, quảng cáo diện rộng vượt ngân sách hộ"], ["Bỏ qua thời tiết", "Không có phương án khi mưa dầm thiếu búp"],
  ["Viết giọng công nghiệp", "Mất chất mộc, thật của thương hiệu"],
])
note("Hồ sơ mô phỏng này được thiết kế để dùng thử Brandea AI với một hộ kinh doanh chè vừa và nhỏ ở Thái Nguyên. Mọi số liệu là giả định.")

OUT.parent.mkdir(parents=True, exist_ok=True)
doc.save(OUT)
for c in COPIES:
  c.parent.mkdir(parents=True, exist_ok=True)
  shutil.copyfile(OUT, c)
print("Đã tạo", OUT, "và", len(COPIES), "bản trong frontend/public")
