import { IS_TEA } from '@/lib/siteVariant';
import { TeaNotice } from '@/components/brand/TeaNotice';

// Bản chính giữ nguyên giao diện 404 mặc định của Next.js (next/error không còn export default ở phiên bản này).
export default function NotFound() {
  if (IS_TEA) return <TeaNotice code="404" title="Trang này chưa có trong vườn chè" body="Có thể đường dẫn đã đổi hoặc gõ nhầm một chữ. Mời bạn quay về trang chủ rồi đi tiếp." action={{ label: 'Về trang chủ', href: '/' }} />;
  return (
    <div style={{ fontFamily: 'system-ui,"Segoe UI",Roboto,Helvetica,Arial,sans-serif', height: '100vh', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div>
        <h1 style={{ display: 'inline-block', margin: '0 20px 0 0', padding: '0 23px 0 0', fontSize: 24, fontWeight: 500, verticalAlign: 'top', lineHeight: '49px', borderRight: '1px solid rgba(0,0,0,.3)' }}>404</h1>
        <div style={{ display: 'inline-block' }}>
          <h2 style={{ fontSize: 14, fontWeight: 400, lineHeight: '49px', margin: 0 }}>This page could not be found.</h2>
        </div>
      </div>
    </div>
  );
}
