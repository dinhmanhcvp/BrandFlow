import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/** true sau khi gắn lên trình duyệt, false lúc render ở máy chủ: thay cho useEffect(() => setMounted(true), []). */
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);
