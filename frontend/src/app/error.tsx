"use client";

import { IS_TEA } from "@/lib/siteVariant";
import { TeaNotice } from "@/components/brand/TeaNotice";

export default function GlobalError({
 error,
 reset,
}: {
 error: Error & { digest?: string };
 reset: () => void;
}) {
 if (IS_TEA) return <TeaNotice code="Ối" title="Có trục trặc nhỏ trên trang này" body="Mời bạn bấm thử lại hoặc tải lại trang. Nếu vẫn lỗi, bạn nhắn cho chúng tôi để được hỗ trợ." action={{ label: "Thử lại", onClick: reset }} />;
 return (
  <div style={{ padding: '40px', background: 'white', color: 'red', zIndex: 99999, position: 'absolute', top: 0, left: 0, width: '100%', height: '100vh' }}>
   <h2>Client-Side Crash Detected!</h2>
   <p>Error Message: {error.message}</p>
   <pre style={{ color: 'black', background: '#ccc', padding: '20px' }}>{error.stack}</pre>
  </div>
 );
}
