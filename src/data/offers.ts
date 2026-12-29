export type OfferStatus = 'pending' | 'preliminary' | 'counter' | 'rejected' | 'accepted';

export interface Offer {
  id: string;
  listingId: string;
  listingTitle: string;
  rent: number;
  amount: number;
  message: string;
  status: OfferStatus;
  counterAmount?: number;
  createdAt: string;
}

export const STATUS_LABELS: Record<OfferStatus, string> = {
  pending: 'قيد الانتظار',
  preliminary: 'موافقة مبدئية',
  counter: 'عرض مضاد',
  rejected: 'مرفوض',
  accepted: 'مقبول',
};

export const STATUS_LABELS_EN: Record<OfferStatus, string> = {
  pending: 'Pending',
  preliminary: 'Preliminary approval',
  counter: 'Counter-offer',
  rejected: 'Rejected',
  accepted: 'Accepted',
};

export function statusLabel(status: OfferStatus, lang: 'ar' | 'en' = 'ar'): string {
  return lang === 'en' ? STATUS_LABELS_EN[status] : STATUS_LABELS[status];
}

export function replyForOffer(offer: Offer): Pick<Offer, 'status' | 'counterAmount'> {
  const ratio = offer.rent > 0 ? offer.amount / offer.rent : 0;
  if (ratio >= 0.9) {
    return { status: 'preliminary' };
  }
  if (ratio >= 0.75) {
    const midpoint = Math.round(((offer.amount + offer.rent) / 2) / 10) * 10;
    return { status: 'counter', counterAmount: midpoint };
  }
  return { status: 'rejected' };
}

export function replyMessage(offer: Offer, lang: 'ar' | 'en' = 'ar'): string {
  const reply = replyForOffer(offer);
  if (lang === 'en') {
    if (reply.status === 'preliminary') return 'The owner preliminarily approved your offer';
    if (reply.status === 'counter') return `The owner countered at EGP ${reply.counterAmount}`;
    return 'The owner rejected the offer';
  }
  if (reply.status === 'preliminary') return 'المالك وافق مبدئياً على عرضك';
  if (reply.status === 'counter') return `المالك رد بعرض مضاد ${reply.counterAmount} ج`;
  return 'المالك رفض العرض';
}

export function settlePendingOffers(offers: Offer[], now: number): Offer[] {
  return offers.map((offer) => {
    if (offer.status !== 'pending') return offer;
    const created = Date.parse(offer.createdAt);
    if (Number.isFinite(created) && now - created > 4000) {
      return { ...offer, ...replyForOffer(offer) };
    }
    return offer;
  });
}
