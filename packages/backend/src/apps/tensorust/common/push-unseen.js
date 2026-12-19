import AlreadyProcessedError from '@/errors/already-processed.js';

// Public samples can include pinned posts or reranked jobs. An already seen
// item does not mean every item after it has also been seen.
export default function pushUnseen($, items, getId) {
  const seen = new Set();

  for (const raw of items) {
    const internalId = getId(raw);
    if (!internalId || seen.has(internalId)) continue;
    seen.add(internalId);

    try {
      $.pushTriggerItem({ raw, meta: { internalId } });
    } catch (error) {
      if (!(error instanceof AlreadyProcessedError)) throw error;
    }
  }
}
