import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';
import { 
  ArrowLeft,
  Heart, 
  ShoppingBag, 
  Compass, 
  Truck, 
  ShieldCheck, 
  Ruler, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft,
  Minus, 
  Plus, 
  Check, 
  Layers
} from 'lucide-react';

export default function ProductDetailPage() {
  const { 
    selectedProductId, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    formatEGP, 
    navigateTo,
    goBack
  } = useStore();

  const product = PRODUCTS.find(p => p.id === selectedProductId) || PRODUCTS[0];

  const [selectedFinish, setSelectedFinish] = useState(product.finishes ? product.finishes[0].name : 'Natural White Oak');
  const [selectedSize, setSelectedSize] = useState(product.sizes ? product.sizes[0] : 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [activeAccordion, setActiveAccordion] = useState('dimensions');
  const [activeImage, setActiveImage] = useState(product.primaryImage);

  const wishlisted = isInWishlist(product.id);

  // Gallery items (fallback to primary & secondary if no gallery)
  const galleryList = product.gallery && product.gallery.length > 0
    ? product.gallery
    : [product.primaryImage, product.secondaryImage].filter(Boolean);

  const activeIndex = galleryList.indexOf(activeImage);
  const currentIndex = activeIndex >= 0 ? activeIndex : 0;

  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  const handlePrevImage = (e) => {
    if (e) e.stopPropagation();
    const nextIdx = (currentIndex - 1 + galleryList.length) % galleryList.length;
    setActiveImage(galleryList[nextIdx]);
  };

  const handleNextImage = (e) => {
    if (e) e.stopPropagation();
    const nextIdx = (currentIndex + 1) % galleryList.length;
    setActiveImage(galleryList[nextIdx]);
  };

  const handleTouchStart = (e) => {
    setTouchEndX(null);
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    if (distance > 45) {
      handleNextImage();
    } else if (distance < -45) {
      handlePrevImage();
    }
  };

  useEffect(() => {
    setActiveImage(product.primaryImage);
    if (product.finishes && product.finishes[0]) setSelectedFinish(product.finishes[0].name);
    if (product.sizes && product.sizes[0]) setSelectedSize(product.sizes[0]);
  }, [product.id, product.primaryImage]);

  const relatedProducts = PRODUCTS.filter(p => p.id !== product.id).slice(0, 3);

  const selectedPieceBreakdown = product.priceBreakdown?.find(item => item.label === selectedSize);
  const activePrice = selectedPieceBreakdown ? selectedPieceBreakdown.price : product.price;

  const handleAddToCart = () => {
    addToCart(product, {
      finish: selectedFinish,
      size: selectedSize,
      price: activePrice,
      quantity
    });
  };

  const handleCustomize = () => {
    const tagLower = (product.tag || '').toLowerCase();
    const b2bLower = (product.b2bTag || '').toLowerCase();
    const catId = (product.categoryId || '').toLowerCase();

    let mappedPieceType = 'Other Bespoke Commission';
    if (tagLower.includes('kitchen')) {
      mappedPieceType = 'Kitchen & Pantry Suite';
    } else if (tagLower.includes('living')) {
      mappedPieceType = 'Living Room & Wall Paneling';
    } else if (tagLower.includes('under-stair')) {
      mappedPieceType = 'Under-Stair Joinery & Storage';
    } else if (tagLower.includes('bespoke joinery') || b2bLower.includes('glass')) {
      mappedPieceType = 'Bespoke Glass & Wood Partition';
    } else if (tagLower.includes('dining')) {
      mappedPieceType = 'Dining table';
    } else if (tagLower.includes('coffee') || tagLower.includes('side table') || tagLower.includes('nesting')) {
      mappedPieceType = 'Coffee table';
    } else if (catId === 'consoles' || tagLower.includes('console') || tagLower.includes('buffet') || tagLower.includes('sideboard')) {
      mappedPieceType = 'Console & Sideboard';
    } else if (tagLower.includes('dressing') || tagLower.includes('wardrobe')) {
      mappedPieceType = 'Dressing Room / Walk-in Closet';
    } else if (catId === 'beds' || catId === 'night-stands') {
      mappedPieceType = 'Bed & Nightstands';
    } else if (catId === 'doors-millwork') {
      mappedPieceType = 'Architectural Ceiling & Doors';
    } else if (catId === 'storage' || catId === 'tv-units' || catId === 'dressers') {
      mappedPieceType = 'Cabinet / Credenza';
    }

    const timberMap = {
      oak: 'American White Oak (Kiln-Dried)',
      walnut: 'European Walnut (Rich Grain)',
      blackened: 'Blackened Solid Ash / Oak',
      beech: 'Egyptian Beech (Fine Local Hardwood)'
    };
    const mappedMaterial = timberMap[(product.timber || '').toLowerCase()] || 'American White Oak (Kiln-Dried)';

    navigateTo('custom', {
      customPreFill: {
        productId: product.id,
        productName: product.name,
        productCategory: product.category,
        productImage: activeImage || product.primaryImage,
        pieceType: mappedPieceType,
        dimensions: product.dimensions?.standard || selectedSize || 'Custom Request',
        preferredMaterial: mappedMaterial,
        selectedFinish,
        selectedSize,
        notes: `Reference product: ${product.name} (${product.category}). Preferred finish: ${selectedFinish}${selectedSize ? `, Size: ${selectedSize}` : ''}. Requesting tailored measurements and adjustments.`
      }
    });
  };

  return (
    <div className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Back Button & Breadcrumbs Bar */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#D8D2C2]">
        <button
          onClick={goBack}
          className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-[#1D2743] hover:text-[#111827] font-semibold transition-colors group cursor-pointer"
          title="Return to previous page"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1 text-[#1D2743]" />
          <span>Back</span>
        </button>

        <nav className="hidden sm:flex items-center space-x-2 text-xs uppercase tracking-widest text-charcoal-500 font-medium">
          <button onClick={() => navigateTo('home')} className="hover:text-[#1D2743] transition-colors">
            Home
          </button>
          <ChevronRight className="w-3 h-3 text-charcoal-400" />
          <button onClick={() => navigateTo('shop')} className="hover:text-[#1D2743] transition-colors">
            Shop
          </button>
          <ChevronRight className="w-3 h-3 text-charcoal-400" />
          <span className="text-charcoal-900">{product.category}</span>
          <ChevronRight className="w-3 h-3 text-charcoal-400" />
          <span className="text-[#1D2743] font-semibold truncate max-w-xs">{product.name}</span>
        </nav>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        
        {/* Left: Product Imagery Gallery */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Product Gallery Carousel Frame with Touch Swipe */}
          <div 
            className="relative aspect-[4/3] sm:aspect-[1/1] overflow-hidden bg-[#FAF8F5] border border-[#D8D2C2] shadow-sm select-none touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={galleryList[currentIndex] || product.primaryImage}
              alt={`${product.name} detailed view`}
              className="w-full h-full object-cover object-center transition-all duration-300"
              draggable={false}
            />

            {/* Navigation Arrows (if multiple gallery photos) */}
            {galleryList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1D2743] shadow-md flex items-center justify-center transition-all duration-200 opacity-90 hover:opacity-100 z-10 cursor-pointer hover:scale-105"
                  aria-label="Previous photo"
                  title="Previous photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1D2743] shadow-md flex items-center justify-center transition-all duration-200 opacity-90 hover:opacity-100 z-10 cursor-pointer hover:scale-105"
                  aria-label="Next photo"
                  title="Next photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Photo Counter Pill (e.g. 1 / 3) */}
                <div className="absolute top-4 left-4 px-2.5 py-1 bg-[#1D2743]/85 text-[#F1E7CC] text-[11px] font-medium tracking-wider rounded backdrop-blur-sm z-10 pointer-events-none">
                  {currentIndex + 1} / {galleryList.length}
                </div>

                {/* Indicator Dots */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
                  {galleryList.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setActiveImage(galleryList[idx]); }}
                      className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                        idx === currentIndex 
                          ? 'w-6 bg-[#1D2743]' 
                          : 'w-2 bg-white/80 hover:bg-white shadow-sm'
                      }`}
                      aria-label={`Go to photo ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Top Right Wishlist Icon */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 ${
                wishlisted 
                  ? 'bg-[#1D2743] text-[#F1E7CC]' 
                  : 'bg-white/90 backdrop-blur-sm text-charcoal-700 hover:text-[#1D2743]'
              }`}
              title="Save to Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Multiple Gallery Photos Thumbnails */}
          {galleryList.length > 1 && (
            <div className="flex items-center gap-3 pt-1">
              {galleryList.map((imgUrl, idx) => {
                const isActive = currentIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`relative w-20 h-20 overflow-hidden border-2 transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#1D2743] ring-1 ring-[#1D2743] opacity-100 shadow-sm'
                        : 'border-[#D8D2C2] opacity-60 hover:opacity-100'
                    }`}
                    title={`View angle ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Craft Guarantee Box */}
          <div className="bg-[#FAF8F5] p-5 border border-[#D8D2C2] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-charcoal-700 mt-6">
            <div className="flex items-center space-x-2.5">
              <Truck className="w-4 h-4 text-[#1D2743] shrink-0" />
              <span>White Glove Cairo Delivery</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1D2743] shrink-0" />
              <span>10-Year Structural Guarantee</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Sparkles className="w-4 h-4 text-[#1D2743] shrink-0" />
              <span>Handcrafted in Ghamra, Cairo</span>
            </div>
          </div>
        </div>

        {/* Right: Product Details, Options, & Actions */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Header Info */}
          <div className="space-y-3 pb-6 border-b border-[#D8D2C2]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-[0.25em] text-[#1d2743] font-bold">
                {product.category}
              </span>
              {product.isCustomized && (
                <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#1D2743] text-[#F1E7CC] font-semibold border border-[#1D2743] shadow-xs">
                  Customized
                </span>
              )}
              {product.tag && (
                <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sand-200/80 text-[#1d2743] font-medium border border-sand-300">
                  {product.tag}
                </span>
              )}
              {product.b2bTag && (
                <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-medium border border-neutral-200">
                  {product.b2bTag}
                </span>
              )}
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl text-charcoal-900 font-normal tracking-tight">
              {product.name}
            </h1>
            <p className="text-2xl font-serif text-[#1d2743] font-semibold">
              {product.priceDisplay || formatEGP(activePrice, product.priceUnit)}
            </p>
            {product.isCustomized && (
              <p className="text-xs text-charcoal-500 font-light mt-0.5">
                Calculated according to square meters (m²) tailored to your space dimensions.
              </p>
            )}
            <p className="text-sm text-charcoal-600 font-light leading-relaxed pt-1">
              {product.description}
            </p>
          </div>

          {/* Option: Wood Finish (only shown for Customized / Price based on m² products) */}
          {(product.isCustomized || !product.price) && product.finishes && (
            <div className="space-y-3">
              <label className="text-xs uppercase tracking-widest font-semibold text-charcoal-800 flex justify-between">
                <span>Timber Finish</span>
                <span className="font-serif italic font-normal text-[#1D2743]">{selectedFinish}</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {product.finishes.map((f) => {
                  const isCurrent = selectedFinish === f.name;
                  return (
                    <button
                      key={f.name}
                      onClick={() => setSelectedFinish(f.name)}
                      className={`flex items-center space-x-2 px-3.5 py-2 border text-xs tracking-wider uppercase transition-all ${
                        isCurrent 
                          ? 'border-[#1D2743] bg-wood-100/60 font-semibold text-wood-950' 
                          : 'border-[#D8D2C2] bg-[#FAF8F5] text-charcoal-600 hover:border-wood-400'
                      }`}
                    >
                      <span 
                        className="w-3.5 h-3.5 rounded-full border border-black/20" 
                        style={{ backgroundColor: f.hex }} 
                      />
                      <span>{f.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Option: Size / Piece (Select Dimensions only for Customized / per m²; Select Piece for multi-piece suites) */}
          {(product.isCustomized || !product.price || product.priceBreakdown) && product.sizes && (
            <div className="space-y-3">
              <label className="text-xs uppercase tracking-widest font-semibold text-charcoal-800 flex justify-between">
                <span>{product.priceBreakdown ? 'Select Piece' : 'Select Dimensions'}</span>
                <span className="text-[11px] text-charcoal-500 font-normal">
                  {product.priceBreakdown ? 'Individual Pricing' : 'Standard & Bespoke'}
                </span>
              </label>
              <div className="space-y-2">
                {product.sizes.map((s) => {
                  const isCurrent = selectedSize === s;
                  const piecePrice = product.priceBreakdown?.find(item => item.label === s)?.price;
                  return (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`w-full text-left px-4 py-3 border text-xs tracking-wider flex items-center justify-between transition-all cursor-pointer ${
                        isCurrent 
                          ? 'border-[#1D2743] bg-[#FAF8F5] font-semibold text-charcoal-900' 
                          : 'border-[#D8D2C2] text-charcoal-600 hover:border-charcoal-400'
                      }`}
                    >
                      <span>{s}</span>
                      <div className="flex items-center space-x-2">
                        {piecePrice && (
                          <span className="font-semibold text-[#1D2743]">{formatEGP(piecePrice)}</span>
                        )}
                        {isCurrent && <Check className="w-4 h-4 text-[#1D2743]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center space-x-4">
              
              {/* Quantity Selector */}
              <div className="flex items-center border border-[#D8D2C2] bg-[#FAF8F5] px-3 py-3 text-xs">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-1 text-charcoal-500 hover:text-charcoal-900"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 font-semibold text-charcoal-800 w-8 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-1 text-charcoal-500 hover:text-charcoal-900"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Primary: Add to Cart or Request Quote */}
              <button
                type="button"
                onClick={product.isCustomized || !product.price ? handleCustomize : handleAddToCart}
                className="flex-1 py-4 bg-[#1d2743] text-[#fae6c3] hover:bg-[#182032] text-xs uppercase tracking-[0.2em] font-medium transition-all shadow-sm flex items-center justify-center space-x-2 rounded-md cursor-pointer"
              >
                {product.isCustomized || !product.price ? (
                  <>
                    <Compass className="w-4 h-4" />
                    <span>Request Custom Quote (Per m²)</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag — {formatEGP(activePrice * quantity, product.priceUnit)}</span>
                  </>
                )}
              </button>
            </div>

            {/* Secondary: Customize This Piece (if standard piece) */}
            {!product.isCustomized && (
              <button
                type="button"
                onClick={handleCustomize}
                className="w-full py-3.5 border border-[#1d2743] text-[#1d2743] hover:bg-[#fae6c3]/20 text-xs uppercase tracking-[0.2em] font-medium transition-all flex items-center justify-center space-x-2 rounded-md"
              >
                <Compass className="w-4 h-4" />
                <span>Tailor & Customize Dimensions</span>
              </button>
            )}
          </div>

          {/* Accordion Specs & Information */}
          <div className="pt-6 border-t border-[#D8D2C2] divide-y divide-[#E9E2D5]">
            
            {/* Dimensions */}
            <div>
              <button
                onClick={() => setActiveAccordion(activeAccordion === 'dimensions' ? null : 'dimensions')}
                className="w-full py-4 text-left flex items-center justify-between text-xs uppercase tracking-widest font-semibold text-charcoal-800"
              >
                <span>Dimensions & Proportions</span>
                <span>{activeAccordion === 'dimensions' ? '−' : '+'}</span>
              </button>
              {activeAccordion === 'dimensions' && (
                <div className="pb-4 text-xs text-charcoal-600 space-y-1.5 font-light leading-relaxed">
                  <p><strong>Standard:</strong> {product.dimensions?.standard || '240 cm (W) x 105 cm (D) x 76 cm (H)'}</p>
                  {product.dimensions?.large && <p><strong>Large:</strong> {product.dimensions.large}</p>}
                  <p className="text-[#1D2743] pt-1 italic">Tailored custom dimensions available upon request.</p>
                </div>
              )}
            </div>

            {/* Materials & Finish */}
            <div>
              <button
                onClick={() => setActiveAccordion(activeAccordion === 'materials' ? null : 'materials')}
                className="w-full py-4 text-left flex items-center justify-between text-xs uppercase tracking-widest font-semibold text-charcoal-800"
              >
                <span>Materials & Finish</span>
                <span>{activeAccordion === 'materials' ? '−' : '+'}</span>
              </button>
              {activeAccordion === 'materials' && (
                <div className="pb-4 text-xs text-charcoal-600 font-light leading-relaxed space-y-2">
                  <p>{product.materials}</p>
                  <p>Finished with organic plant-based oils and durable low-VOC protective coats formulated for Mediterranean climates.</p>
                </div>
              )}
            </div>

            {/* Delivery */}
            <div>
              <button
                onClick={() => setActiveAccordion(activeAccordion === 'delivery' ? null : 'delivery')}
                className="w-full py-4 text-left flex items-center justify-between text-xs uppercase tracking-widest font-semibold text-charcoal-800"
              >
                <span>Delivery & White-Glove Assembly</span>
                <span>{activeAccordion === 'delivery' ? '−' : '+'}</span>
              </button>
              {activeAccordion === 'delivery' && (
                <div className="pb-4 text-xs text-charcoal-600 font-light leading-relaxed space-y-2">
                  <p><strong>Lead Time:</strong> {product.leadTime}</p>
                  <p>{product.delivery}</p>
                  <button 
                    onClick={() => navigateTo('shipping')}
                    className="text-[#1D2743] underline underline-offset-2 hover:text-wood-900 block pt-1 font-medium"
                  >
                    View White-Glove Delivery Details & Zones →
                  </button>
                </div>
              )}
            </div>

            {/* Care Instructions */}
            <div>
              <button
                onClick={() => setActiveAccordion(activeAccordion === 'care' ? null : 'care')}
                className="w-full py-4 text-left flex items-center justify-between text-xs uppercase tracking-widest font-semibold text-charcoal-800"
              >
                <span>Care Instructions</span>
                <span>{activeAccordion === 'care' ? '−' : '+'}</span>
              </button>
              {activeAccordion === 'care' && (
                <div className="pb-4 text-xs text-charcoal-600 font-light leading-relaxed space-y-1.5">
                  <p>• Wipe clean using a soft, dry cotton cloth.</p>
                  <p>• For spills, blot immediately with a slightly damp cloth and wipe dry.</p>
                  <p>• Avoid harsh chemical detergents and direct prolonged placement over heating radiators.</p>
                  <p>• Re-nourish annually with Prime natural beeswax conditioning paste.</p>
                  <button 
                    onClick={() => navigateTo('care-guide')}
                    className="text-[#1D2743] underline underline-offset-2 hover:text-wood-900 block pt-1 font-medium"
                  >
                    View Full Solid Wood Care & Preservation Guide →
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* You May Also Like Section */}
      <div className="mt-24 pt-16 border-t border-[#D8D2C2]">
        <div className="mb-10 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-wood-500 font-semibold block mb-2">
            Curated Pairings
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-charcoal-900 font-normal">
            You May Also Like
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {relatedProducts.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>

    </div>
  );
}
