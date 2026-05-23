'use client';

import { useEffect, useState } from 'react';
import { findCampaign, incrementCampaignScan, type IdeCampaign } from './ide-campaign-store';
import type { ActivityType } from '@/components/ide/ActivitySelect';

export interface CampaignContext {
  campaign: IdeCampaign | null;
  glowColor: string;
  activityOrder: ActivityType[];
  showIntro: boolean;
  dismissIntro: () => void;
}

const DEFAULT_ACTIVITY_ORDER: ActivityType[] = [
  'wheel', 'flip', 'dice', 'thisorthat', 'doors', 'mood', 'emotion',
];

const DEFAULT_GLOW = '#62acff';

export function useIdeCampaign(): CampaignContext {
  const [campaign, setCampaign] = useState<IdeCampaign | null>(null);
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const campaignSlug = params.get('campaign');
    const city         = params.get('city');
    const event        = params.get('event');

    if (!campaignSlug && !city && !event) return;

    const found = findCampaign({
      campaign: campaignSlug ?? undefined,
      city:     city ?? undefined,
      event:    event ?? undefined,
    });

    if (found) {
      setCampaign(found);
      if (found.introEnabled) setShowIntro(true);
      if (campaignSlug) incrementCampaignScan(found.slug);
    }
  }, []);

  return {
    campaign,
    glowColor:     campaign?.glowColor ?? DEFAULT_GLOW,
    activityOrder: campaign?.activityPriority.length
      ? campaign.activityPriority
      : DEFAULT_ACTIVITY_ORDER,
    showIntro,
    dismissIntro: () => setShowIntro(false),
  };
}
