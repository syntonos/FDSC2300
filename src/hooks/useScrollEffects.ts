import { useEffect } from 'react';

function scrollProgress(anchor: HTMLElement, translation = 0) {
  const top = anchor.getBoundingClientRect().top - translation;
  // Use the viewport rather than the full height of a stacked grid or tall preview.
  const progress = (innerHeight * .45 - top) / (innerHeight * .55);
  return Math.max(-1, Math.min(1, progress));
}

/** Move cover and home-page layers with scroll while honoring reduced motion. */
export function useScrollEffects(route: string) {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const images = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
    const collage = document.querySelector<HTMLElement>('[data-about-collage]');
    const layers = [...(collage?.querySelectorAll<HTMLElement>('[data-parallax-layer]') ?? [])];
    const featuredGrid = document.querySelector<HTMLElement>('[data-dish-parallax]');
    const cards = [...(featuredGrid?.querySelectorAll<HTMLElement>('.dish-card') ?? [])];
    const menuPreview = document.querySelector<HTMLElement>('[data-menu-preview]');
    const menuSection = menuPreview?.querySelector<HTMLElement>('.next-section');
    const cardTravel = [-30, 23, -34];
    let frame = 0;
    const update = () => {
      frame = 0;
      if (motion.matches) {
        [...images, ...layers].forEach(element => element.style.removeProperty('transform'));
        cards.forEach(card => card.style.removeProperty('--preview-drift'));
        menuSection?.style.removeProperty('--preview-drift');
        return;
      }
      for (const image of images) {
        const rect = image.parentElement!.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          const limit = Math.min(65, rect.height * .05);
          const offset = (innerHeight / 2 - rect.top - rect.height / 2) * .1;
          image.style.transform = `translate3d(0, ${Math.max(-limit, Math.min(limit, offset))}px, 0) scale(1.12)`;
        }
      }
      const mobile = innerWidth <= 760;
      if (collage) {
        const travel = scrollProgress(collage) * (mobile ? .76 : 1);
        for (const layer of layers) {
          const offset = travel * Number(layer.dataset.parallaxLayer);
          layer.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
        }
      }
      const previewScale = mobile ? .75 : 1;
      cards.forEach((card, index) => {
        // Measure each card independently and subtract its previous translation.
        const translation = Number.parseFloat(card.style.getPropertyValue('--preview-drift')) || 0;
        const offset = scrollProgress(card, translation) * previewScale * cardTravel[index % cardTravel.length];
        card.style.setProperty('--preview-drift', `${offset.toFixed(2)}px`);
      });
      if (menuPreview && menuSection) {
        const offset = scrollProgress(menuPreview) * previewScale * -22;
        menuSection.style.setProperty('--preview-drift', `${offset.toFixed(2)}px`);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    let active = true;
    document.fonts?.ready.then(() => { if (active) schedule(); });
    schedule();
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, [route]);
}
