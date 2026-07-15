import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  useListCategories, 
  useListMenuItems, 
  useGetMenuItem, 
  useListMenuItemRatings,
  useCreateMenuItemRating,
  getGetMenuItemQueryKey,
  getListMenuItemRatingsQueryKey
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Search, Star, Plus, Info, X } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { useCart } from '../context/cart-context';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useTranslation } from 'react-i18next';

const ratingSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().optional()
});

export function Menu() {
  const [location] = useLocation();
  const queryParams = new URLSearchParams(window.location.search);
  const initialItemId = queryParams.get('item');
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<number | null>(initialItemId ? parseInt(initialItemId) : null);
  
  const { addItem } = useCart();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: categories = [] } = useListCategories();
  const { data: menuItems = [], isLoading: isLoadingItems } = useListMenuItems({ 
    categoryId: selectedCategoryId, 
    search: debouncedSearch || undefined 
  });

  // Modal Queries
  const { data: selectedItem, isLoading: isLoadingItem } = useGetMenuItem(selectedItemId || 0, {
    query: {
      enabled: !!selectedItemId,
      queryKey: selectedItemId ? getGetMenuItemQueryKey(selectedItemId) : ['dummy']
    }
  });

  const { data: ratings = [] } = useListMenuItemRatings(selectedItemId || 0, {
    query: {
      enabled: !!selectedItemId,
      queryKey: selectedItemId ? getListMenuItemRatingsQueryKey(selectedItemId) : ['dummy']
    }
  });

  const createRating = useCreateMenuItemRating();

  const ratingForm = useForm<z.infer<typeof ratingSchema>>({
    resolver: zodResolver(ratingSchema),
    defaultValues: {
      customerName: '',
      rating: 5,
      comment: ''
    }
  });

  const onSubmitRating = (values: z.infer<typeof ratingSchema>) => {
    if (!selectedItemId) return;
    createRating.mutate({ id: selectedItemId, data: values }, {
      onSuccess: () => {
        toast({ title: t('menu.reviewSuccessTitle'), description: t('menu.reviewSuccess') });
        ratingForm.reset();
        queryClient.invalidateQueries({ queryKey: getListMenuItemRatingsQueryKey(selectedItemId) });
        queryClient.invalidateQueries({ queryKey: getGetMenuItemQueryKey(selectedItemId) });
      },
      onError: () => {
        toast({ title: t('menu.reviewErrorTitle'), description: t('menu.reviewError'), variant: "destructive" });
      }
    });
  };

  const handleAddToCart = (e: React.MouseEvent, item: typeof menuItems[0]) => {
    e.stopPropagation();
    addItem({
      id: item.id,
      name: item.name,
      priceCents: item.priceCents,
      imageUrl: item.imageUrl
    });
    toast({
      title: t('menu.addedTitle'),
      description: `${item.name} ${t('menu.addedDesc')}`,
    });
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="font-serif text-4xl font-bold text-foreground mb-2">{t('menu.title')}</h1>
            <p className="text-muted-foreground">{t('menu.subtitle')}</p>
          </div>
          
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
            <div className="relative w-full sm:w-64">
              <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground`} />
              <input 
                type="search" 
                placeholder={t('menu.searchPlaceholder')}
                className={`w-full h-10 ${isRTL ? 'pr-9 pl-4' : 'pl-9 pr-4'} rounded-md border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow`}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex overflow-x-auto pb-4 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 hide-scrollbar gap-2">
          <button
            onClick={() => setSelectedCategoryId(undefined)}
            className={cn(
              "whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border",
              selectedCategoryId === undefined 
                ? "bg-primary text-primary-foreground border-primary" 
                : "bg-card text-foreground border-border hover:bg-secondary"
            )}
          >
            {t('menu.allItems')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={cn(
                "whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border",
                selectedCategoryId === cat.id 
                  ? "bg-primary text-primary-foreground border-primary" 
                  : "bg-card text-foreground border-border hover:bg-secondary"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {isLoadingItems ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="animate-pulse bg-card rounded-xl border border-border h-80"></div>
            ))}
          </div>
        ) : menuItems.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-xl border border-border border-dashed">
            <Info className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="font-serif text-xl font-medium text-foreground mb-2">{t('menu.noItemsTitle')}</h3>
            <p className="text-muted-foreground">{t('menu.noItemsSubtitle')}</p>
            <Button variant="outline" className="mt-4" onClick={() => { setSearchInput(''); setSelectedCategoryId(undefined); }}>
              {t('menu.clearFilters')}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {menuItems.map((item) => (
              <div 
                key={item.id} 
                className="group flex flex-col bg-card rounded-xl border border-border overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer"
                onClick={() => setSelectedItemId(item.id)}
              >
                <div className="relative aspect-[4/3] w-full bg-secondary overflow-hidden">
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      alt={item.name} 
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground text-sm">No Image</div>
                  )}
                  {!item.isAvailable && (
                    <div className={`absolute top-2 ${isRTL ? 'left-2' : 'right-2'} bg-background/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-muted-foreground`}>
                      {t('menu.soldOut')}
                    </div>
                  )}
                </div>
                
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <h3 className="font-serif font-bold text-lg text-foreground leading-tight">{item.name}</h3>
                    <span className="font-medium bg-secondary px-2 py-0.5 rounded text-sm shrink-0">
                      {formatCurrency(item.priceCents)}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-1">
                    {item.description}
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center text-amber-500 text-sm">
                      <Star className="h-4 w-4 fill-current" />
                      <span className={`${isRTL ? 'mr-1' : 'ml-1'} font-medium text-foreground`}>{item.averageRating?.toFixed(1) || t('home.newItem')}</span>
                      <span className={`text-muted-foreground ${isRTL ? 'mr-1' : 'ml-1'}`}>({item.ratingCount})</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-8 w-8 p-0 rounded-full hover:bg-primary/10 hover:text-primary"
                      onClick={(e) => handleAddToCart(e, item)}
                      disabled={!item.isAvailable}
                    >
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Item Detail Modal */}
      <Dialog open={!!selectedItemId} onOpenChange={(open) => !open && setSelectedItemId(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden bg-card gap-0">
          <DialogTitle className="sr-only">Menu Item Details</DialogTitle>
          
          {isLoadingItem || !selectedItem ? (
            <div className="h-96 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row h-full max-h-[85vh]">
              {/* Image side */}
              <div className="md:w-1/2 bg-secondary relative">
                {selectedItem.imageUrl ? (
                  <img 
                    src={selectedItem.imageUrl} 
                    alt={selectedItem.name} 
                    className="w-full h-64 md:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-64 md:h-full flex items-center justify-center text-muted-foreground">{t('menu.noImage')}</div>
                )}
                {!selectedItem.isAvailable && (
                  <div className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'} bg-background px-3 py-1 rounded shadow text-sm font-bold text-muted-foreground`}>
                    {t('menu.currentlySoldOut')}
                  </div>
                )}
              </div>
              
              {/* Content side */}
              <div className="md:w-1/2 flex flex-col h-full overflow-y-auto">
                <div className="p-6 border-b border-border">
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="font-serif text-2xl font-bold">{selectedItem.name}</h2>
                    <span className="text-lg font-medium">{formatCurrency(selectedItem.priceCents)}</span>
                  </div>
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {selectedItem.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-muted-foreground">{selectedItem.description}</p>
                  
                  <Button 
                    className="w-full mt-6" 
                    onClick={(e) => handleAddToCart(e, selectedItem)}
                    disabled={!selectedItem.isAvailable}
                  >
                    {t('menu.addToSelection')}
                  </Button>
                </div>

                <div className="p-6 bg-secondary/30 flex-1">
                  <h3 className="font-serif font-bold text-lg mb-4 flex items-center gap-2">
                    <Star className="h-5 w-5 text-amber-500 fill-current" />
                    {t('menu.reviews')}
                  </h3>
                  
                  <div className="space-y-4 mb-8">
                    {ratings.length === 0 ? (
                      <p className="text-sm text-muted-foreground italic">{t('menu.noReviewsYet')}</p>
                    ) : (
                      ratings.map(r => (
                        <div key={r.id} className="bg-card p-4 rounded-lg border border-border shadow-sm">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium text-sm">{r.customerName}</span>
                            <div className="flex text-amber-500">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} className={cn("h-3 w-3", i < r.rating ? "fill-current" : "text-muted opacity-30")} />
                              ))}
                            </div>
                          </div>
                          {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                          <p className="text-xs text-muted-foreground/60 mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-card p-4 rounded-lg border border-border">
                    <h4 className="font-medium text-sm mb-4">{t('menu.writeReview')}</h4>
                    <Form {...ratingForm}>
                      <form onSubmit={ratingForm.handleSubmit(onSubmitRating)} className="space-y-3">
                        <FormField
                          control={ratingForm.control}
                          name="customerName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">{t('menu.reviewName')}</FormLabel>
                              <FormControl>
                                <input {...field} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={ratingForm.control}
                          name="rating"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">{t('menu.reviewRating')}</FormLabel>
                              <FormControl>
                                <input type="number" min="1" max="5" {...field} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={ratingForm.control}
                          name="comment"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">{t('menu.reviewComment')}</FormLabel>
                              <FormControl>
                                <textarea {...field} className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" size="sm" className="w-full" disabled={createRating.isPending}>
                          {createRating.isPending ? t('menu.submitting') : t('menu.submitReview')}
                        </Button>
                      </form>
                    </Form>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}
