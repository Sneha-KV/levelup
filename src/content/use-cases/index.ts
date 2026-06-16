import { UseCase } from '@/types/domain'

import { designUrlShortener } from './design-url-shortener'
import { designTwitter } from './design-twitter'
import { designChatSystem } from './design-chat-system'
import { designYoutube } from './design-youtube'
import { designUber } from './design-uber'
import { designRateLimiter } from './design-rate-limiter'
import { designNotificationSystem } from './design-notification-system'
import { designSearchAutocomplete } from './design-search-autocomplete'
import { designDistributedCache } from './design-distributed-cache'
import { designPaymentSystem } from './design-payment-system'
import { designGoogleDocsFe } from './design-google-docs-fe'
import { designInstagramFeedFe } from './design-instagram-feed-fe'
import { designFigmaFe } from './design-figma-fe'
import { designEcommerceFe } from './design-ecommerce-fe'
import { designChatAppFe } from './design-chat-app-fe'
import { designDashboardFe } from './design-dashboard-fe'
import { designFormBuilderFe } from './design-form-builder-fe'
import { designSpreadsheetFe } from './design-spreadsheet-fe'
import { designVideoPlayerFe } from './design-video-player-fe'
import { designComponentLibraryFe } from './design-component-library-fe'

export const allUseCases: UseCase[] = [
  designUrlShortener,
  designTwitter,
  designChatSystem,
  designYoutube,
  designUber,
  designRateLimiter,
  designNotificationSystem,
  designSearchAutocomplete,
  designDistributedCache,
  designPaymentSystem,
  designGoogleDocsFe,
  designInstagramFeedFe,
  designFigmaFe,
  designEcommerceFe,
  designChatAppFe,
  designDashboardFe,
  designFormBuilderFe,
  designSpreadsheetFe,
  designVideoPlayerFe,
  designComponentLibraryFe,
]

export function getUseCase(slug: string): UseCase | undefined {
  return allUseCases.find((uc) => uc.slug === slug)
}

export function getUseCasesByDifficulty(difficulty: 'intermediate' | 'advanced'): UseCase[] {
  return allUseCases.filter((uc) => uc.difficulty === difficulty)
}

export {
  designUrlShortener,
  designTwitter,
  designChatSystem,
  designYoutube,
  designUber,
  designRateLimiter,
  designNotificationSystem,
  designSearchAutocomplete,
  designDistributedCache,
  designPaymentSystem,
  designGoogleDocsFe,
  designInstagramFeedFe,
  designFigmaFe,
  designEcommerceFe,
  designChatAppFe,
  designDashboardFe,
  designFormBuilderFe,
  designSpreadsheetFe,
  designVideoPlayerFe,
  designComponentLibraryFe,
}
