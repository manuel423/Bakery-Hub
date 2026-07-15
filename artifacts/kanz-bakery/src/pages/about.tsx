import aboutImage from '@assets/generated_images/about-baker.jpg';
import { Heart, Leaf, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function About() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">{t('about.title')}</h1>
          <p className="text-lg text-muted-foreground">
            {t('about.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center mb-24">
          <div className="relative">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src={aboutImage} 
                alt="Baker kneading fresh dough on a wooden table" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-secondary rounded-full -z-10 blur-3xl opacity-50"></div>
          </div>
          
          <div className="space-y-6">
            <h2 className="font-serif text-3xl font-bold text-foreground">{t('about.bakedWithIntention')}</h2>
            <p className="text-muted-foreground leading-relaxed">
              {t('about.body1')}
            </p>
            <p className="text-muted-foreground leading-relaxed">
              {t('about.body2')}
            </p>
            <p className="text-muted-foreground leading-relaxed font-medium text-foreground">
              {t('about.body3')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-t border-border">
          <div className="text-center p-6">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <Leaf className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold mb-3">{t('about.honestIngredients')}</h3>
            <p className="text-muted-foreground text-sm">
              {t('about.honestIngredientsBody')}
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold mb-3">{t('about.craftedByHand')}</h3>
            <p className="text-muted-foreground text-sm">
              {t('about.craftedByHandBody')}
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold mb-3">{t('about.communityFirst')}</h3>
            <p className="text-muted-foreground text-sm">
              {t('about.communityFirstBody')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
