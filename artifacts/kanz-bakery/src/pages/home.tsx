import { Link } from 'wouter';
import heroImage from '@assets/generated_images/hero-bakery.jpg';
import { useListFeaturedMenuItems } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '../lib/utils';
import { ArrowRight, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function Home() {
  const { data: featuredItems, isLoading } = useListFeaturedMenuItems();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Warm neighborhood bakery interior" 
            className="w-full h-full object-cover object-center"
          />
          <div className={`absolute inset-0 ${isRTL ? 'bg-gradient-to-l' : 'bg-gradient-to-r'} from-background/95 via-background/80 to-transparent`}></div>
        </div>
        
        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight mb-6">
              {t('home.heroTitle')}
            </h1>
            <p className="text-lg md:text-xl text-foreground/80 mb-8 max-w-xl">
              {t('home.heroSubtitle')}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/menu" className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
                {t('home.browseMenu')}
              </Link>
              <Link href="/catering" className="inline-flex h-12 items-center justify-center rounded-md border border-input bg-background/50 backdrop-blur px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
                {t('home.cateringEvents')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Items */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">{t('home.favoritesTitle')}</h2>
              <p className="text-muted-foreground max-w-2xl">{t('home.favoritesSubtitle')}</p>
            </div>
            <Link href="/menu" className="hidden md:flex items-center gap-2 text-primary font-medium hover:underline">
              {t('home.seeFullMenu')} <ArrowRight className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="bg-secondary w-full aspect-square rounded-lg"></div>
                  <div className="bg-secondary h-6 w-2/3 rounded"></div>
                  <div className="bg-secondary h-4 w-1/3 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredItems?.slice(0, 3).map((item) => (
                <Link key={item.id} href={`/menu?item=${item.id}`} className="group flex flex-col gap-4 bg-card rounded-xl border border-border p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-secondary">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">No image</div>
                    )}
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-serif text-xl font-bold text-foreground group-hover:text-primary transition-colors">{item.name}</h3>
                      <span className="font-medium text-foreground bg-secondary px-2 py-1 rounded text-sm">{formatCurrency(item.priceCents)}</span>
                    </div>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{item.description}</p>
                    <div className="mt-auto flex items-center gap-2 text-sm">
                      <div className="flex items-center text-amber-500">
                        <Star className="h-4 w-4 fill-current" />
                        <span className={`${isRTL ? 'mr-1' : 'ml-1'} font-medium text-foreground`}>{item.averageRating?.toFixed(1) || t('home.newItem')}</span>
                      </div>
                      <span className="text-muted-foreground">({item.ratingCount} {t('home.reviews')})</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-12 text-center md:hidden">
            <Link href="/menu" className="inline-flex items-center gap-2 text-primary font-medium hover:underline">
              {t('home.seeFullMenu')} <ArrowRight className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>
        </div>
      </section>
      
      {/* Banner / CTA */}
      <section className="py-24 bg-primary text-primary-foreground text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="font-serif text-4xl font-bold mb-6">{t('home.celebrationTitle')}</h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            {t('home.celebrationSubtitle')}
          </p>
          <Link href="/catering" className="inline-flex h-12 items-center justify-center rounded-md bg-background px-8 text-sm font-medium text-foreground shadow transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
            {t('home.requestQuote')}
          </Link>
        </div>
      </section>
    </div>
  );
}
