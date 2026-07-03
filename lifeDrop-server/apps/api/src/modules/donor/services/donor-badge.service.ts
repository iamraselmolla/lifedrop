// apps/api/src/modules/donor/services/donor-badge.service.ts

import { Injectable } from '@nestjs/common';

@Injectable()
export class DonorBadgeService {
  calculateBadge(totalDonations: number): string {
    if (totalDonations >= 50) return 'HERO_DONOR';
    if (totalDonations >= 25) return 'PLATINUM_DONOR';
    if (totalDonations >= 10) return 'GOLD_DONOR';
    if (totalDonations >= 5) return 'SILVER_DONOR';
    if (totalDonations >= 2) return 'BRONZE_DONOR';
    if (totalDonations === 1) return 'FIRST_TIME_DONOR';
    return null;
  }

  getBadgeDescription(badge: string): string {
    const descriptions = {
      FIRST_TIME_DONOR: 'Made first donation',
      BRONZE_DONOR: '2+ donations',
      SILVER_DONOR: '5+ donations',
      GOLD_DONOR: '10+ donations',
      PLATINUM_DONOR: '25+ donations',
      HERO_DONOR: '50+ donations - A true lifesaver!',
    };

    return descriptions[badge] || 'Active Donor';
  }

  getAllBadges() {
    return [
      {
        badge: 'FIRST_TIME_DONOR',
        description: 'Made first donation',
        icon: '🎉',
        minDonations: 1,
      },
      {
        badge: 'BRONZE_DONOR',
        description: '2+ donations',
        icon: '🥉',
        minDonations: 2,
      },
      {
        badge: 'SILVER_DONOR',
        description: '5+ donations',
        icon: '🥈',
        minDonations: 5,
      },
      {
        badge: 'GOLD_DONOR',
        description: '10+ donations',
        icon: '🥇',
        minDonations: 10,
      },
      {
        badge: 'PLATINUM_DONOR',
        description: '25+ donations',
        icon: '💎',
        minDonations: 25,
      },
      {
        badge: 'HERO_DONOR',
        description: '50+ donations - A true lifesaver!',
        icon: '🦸',
        minDonations: 50,
      },
    ];
  }
}