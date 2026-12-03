'use client';

import Image from 'next/image';
import { useRef, useState, type DragEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Cube, Eject } from 'iconoir-react';
import type { StackTechnologyId } from '@/content/stack';

export const STACK_DRAG_DATA_TYPE = 'application/x-stack-technology';

export type StackDetailTechnology = {
  id: StackTechnologyId;
  name: string;
  description: string;
  brandMark: string;
};

export type StackDetailFeedback =
  | { kind: 'received' | 'ejected'; name: string }
  | { kind: 'replaced'; name: string; replacedName: string };

type Props = {
  technology: StackDetailTechnology | null;
  feedback: StackDetailFeedback | null;
  canDragCard?: boolean;
  canReceiveTechnology: (id: string) => boolean;
  onReceive: (id: string) => void;
  onEject: () => void;
};

function getDraggedTechnologyId(event: DragEvent<HTMLElement>): string | null {
  if (!Array.from(event.dataTransfer.types).includes(STACK_DRAG_DATA_TYPE)) {
    return null;
  }

  return event.dataTransfer.getData(STACK_DRAG_DATA_TYPE) || null;
}

export default function StackDetail({
  technology,
  feedback,
  canDragCard = false,
  canReceiveTechnology,
  onReceive,
  onEject,
}: Props) {
  const t = useTranslations('stack');
  const [isDropActive, setIsDropActive] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);

  const handleDragEnter = (event: DragEvent<HTMLElement>) => {
    const id = getDraggedTechnologyId(event);
    if (!id || !canReceiveTechnology(id)) return;

    event.preventDefault();
    setIsDropActive(true);
  };

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    const id = getDraggedTechnologyId(event);
    if (id && canReceiveTechnology(id)) event.preventDefault();
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsDropActive(false);

    const id = getDraggedTechnologyId(event);
    if (id && canReceiveTechnology(id)) onReceive(id);
  };

  let feedbackMessage: string | null = null;
  if (feedback?.kind === 'received') {
    feedbackMessage = t('detail.feedback.received', { name: feedback.name });
  } else if (feedback?.kind === 'replaced') {
    feedbackMessage = t('detail.feedback.replaced', {
      name: feedback.name,
      replacedName: feedback.replacedName,
    });
  } else if (feedback?.kind === 'ejected') {
    feedbackMessage = t('detail.feedback.ejected', { name: feedback.name });
  }

  return (
    <div
      ref={detailRef}
      tabIndex={-1}
      role="region"
      aria-label={t('detail.label')}
      aria-live="polite"
      data-stack-detail
      data-slot-state={technology ? 'occupied' : 'empty'}
      data-slot-technology={technology?.id}
      data-drop-active={isDropActive}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDropActive(false)}
      onDrop={handleDrop}
    >
      {technology ? (
        <div key={technology.id} data-stack-detail-technology={technology.id}>
          <div data-stack-detail-heading>
            <Image
              src={technology.brandMark}
              alt=""
              aria-hidden="true"
              role="img"
              width={80}
              height={56}
              unoptimized
              data-stack-brand-mark
              className="h-14 w-20 shrink-0 object-contain"
            />
            <h3>{technology.name}</h3>
          </div>
          <p
            data-stack-detail-description
            className="max-w-prose text-body"
          >
            {technology.description}
          </p>
          <button
            type="button"
            title={t('detail.eject')}
            data-stack-eject
            onClick={(event) => {
              if (event.detail === 0 && document.activeElement === event.currentTarget) {
                detailRef.current?.focus({ preventScroll: true });
              }
              onEject();
            }}
          >
            <Eject aria-hidden="true" focusable="false" width={20} height={20} />
            <span data-stack-eject-label>{t('detail.eject')}</span>
          </button>
        </div>
      ) : (
        <div data-stack-detail-empty-state>
          <Cube aria-hidden="true" focusable="false" width={32} height={32} />
          <p data-stack-detail-empty>{t(canDragCard ? 'detail.emptyWithDrag' : 'detail.empty')}</p>
        </div>
      )}
      {feedbackMessage && <p role="status">{feedbackMessage}</p>}
    </div>
  );
}
