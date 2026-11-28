import { useEffect } from 'react';
export function usePageMeta(description: string) {
  useEffect(() => {
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [description]);
}
