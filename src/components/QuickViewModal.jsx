import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Heart, ShoppingBag, Eye, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export default function QuickViewModal() {
  const { 
    quickViewProduct, 
    setQuickViewProduct, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    formatEGP, 
    viewProduct 
  } = useStore();

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const wishlisted = isInWishlist(product.id);

  const [selectedFinish, setSelectedFinish] = useState(
    product.finishes ? product.finishes[0].name : 'Natural White Oak'
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes ? product.sizes[0] : 'Standard'
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const galleryList = product.gallery && product.gallery.length > 0
    ? product.gallery
    : [product.primaryImage, product.secondaryImage].filter(Boolean);

  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  const handlePrevImage = (e) => {
    if (e) e.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + galleryList.length) % galleryList.length);
  };

  const handleNextImage = (e) => {
    if (e) e.stopPropagation();
    setActiveImageIndex((prev) => (prev + 1) % galleryList.length);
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
    setActiveImageIndex(0);
    if (product.finishes && product.finishes[0]) setSelectedFinish(product.finishes[0].name);
    if (product.sizes && product.sizes[0]) setSelectedSize(product.sizes[0]);
  }, [product.id]);

  const selectedPieceBreakdown = product.priceBreakdown?.find(item => item.label === selectedSize);
  const activePrice = selectedPieceBreakdown ? selectedPieceBreakdown.price : product.price;

  const handleAdd = () => {
    addToCart(product, {
      finish: selectedFinish,
      size: selectedSize,
      price: activePrice,
      quantity
    });
    setQuickViewProduct(null);
  };

  const handleFullView = () => {
    const id = product.id;
    setQuickViewProduct(null);
    viewProduct(id);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => setQuickViewProduct(null)}
      />

      {/* Modal Dialog */}
      <div className="relative bg-[#FAF8F5] border border-[#D8D2C2] max-w-3xl w-full shadow-2xl z-10 overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 text-charcoal-500 hover:text-charcoal-900 bg-white/80 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Image Frame with Swipe and Navigation */}
          <div 
            className="aspect-square bg-[#EFECE6] relative overflow-hidden select-none touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={galleryList[activeImageIndex] || product.primaryImage}
              alt={product.name}
              className="w-full h-full object-cover object-center transition-all duration-300"
              draggable={false}
            />

            {/* Prev / Next Arrows if multiple photos */}
            {galleryList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1D2743] shadow flex items-center justify-center transition-all opacity-90 hover:opacity-100 z-10 cursor-pointer"
                  aria-label="Previous photo"
                  title="Previous photo"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1D2743] shadow flex items-center justify-center transition-all opacity-90 hover:opacity-100 z-10 cursor-pointer"
                  aria-label="Next photo"
                  title="Next photo"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Counter & Indicator Dots */}
                <div className="absolute top-3 left-3 px-2 py-0.5 bg-[#1D2743]/85 text-[#F1E7CC] text-[10px] font-medium tracking-wider rounded backdrop-blur-sm z-10 pointer-events-none">
                  {activeImageIndex + 1} / {galleryList.length}
                </div>

                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
                  {galleryList.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setActiveImageIndex(idx); }}
                      className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                        idx === activeImageIndex 
                          ? 'w-5 bg-[#1D2743]' 
                          : 'w-1.5 bg-white/80 hover:bg-white shadow-sm'
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#1d2743] font-bold">
                  {product.category}
                </span>
                {product.isCustomized && (
                  <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1D2743] text-[#F1E7CC] font-semibold border border-[#1D2743]">
                    Customized
                  </span>
                )}
                {product.tag && (
                  <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-sand-200/80 text-[#1d2743] font-medium border border-sand-300">
                    {product.tag}
                  </span>
                )}
                {product.b2bTag && (
                  <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-medium border border-neutral-200">
                    {product.b2bTag}
                  </span>
                )}
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-charcoal-900 font-normal mt-1">
                {product.name}
              </h3>
              <p className="text-xl font-serif text-[#1d2743] font-semibold mt-2">
                {product.priceDisplay || formatEGP(activePrice, product.priceUnit)}
              </p>
              <p className="text-xs text-charcoal-600 font-light mt-3 leading-relaxed">
                {product.tagline || product.description}
              </p>

              {/* Piece Options (for multi-piece suites with individual pricing) */}
              {product.priceBreakdown && (
                <div className="mt-4 space-y-2">
                  <label className="text-[11px] uppercase tracking-wider text-charcoal-700 font-semibold block">
                    Select Piece: <span className="font-normal text-charcoal-500">{selectedSize}</span>
                  </label>
                  <div className="space-y-1.5">
                    {product.priceBreakdown.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setSelectedSize(item.label)}
                        className={`w-full px-3 py-2 text-[11px] border tracking-wider transition-all flex items-center justify-between cursor-pointer ${
                          selectedSize === item.label
                            ? 'border-[#1D2743] bg-wood-100 font-semibold text-charcoal-900'
                            : 'border-[#D8D2C2] bg-white text-charcoal-600 hover:border-wood-400'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="font-semibold text-[#1D2743]">{formatEGP(item.price)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Finish Options (only for Customized / Price based on m² products) */}
              {(product.isCustomized || !product.price) && product.finishes && (
                <div className="mt-4 space-y-2">
                  <label className="text-[11px] uppercase tracking-wider text-charcoal-700 font-semibold block">
                    Finish: <span className="font-normal text-charcoal-500">{selectedFinish}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.finishes.map((f) => (
                      <button
                        key={f.name}
                        onClick={() => setSelectedFinish(f.name)}
                        className={`px-3 py-1.5 text-[11px] border tracking-wider transition-all flex items-center space-x-1.5 ${
                          selectedFinish === f.name 
                            ? 'border-[#1D2743] bg-wood-100 font-medium' 
                            : 'border-[#D8D2C2] bg-white text-charcoal-600 hover:border-wood-400'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: f.hex }} />
                        <span>{f.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-[#D8D2C2]">
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={product.isCustomized || !product.price ? handleFullView : handleAdd}
                  className="flex-1 py-3.5 bg-[#1D2743] text-[#F1E7CC] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#141B2E] transition-colors flex items-center justify-center space-x-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{product.isCustomized || !product.price ? 'Request Custom Quote (Per m²)' : 'Add to Bag'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-3.5 border transition-colors ${
                    wishlisted ? 'border-[#1D2743] bg-[#1D2743] text-[#F1E7CC]' : 'border-[#D8D2C2] hover:border-charcoal-400 text-charcoal-700'
                  }`}
                  title="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleFullView}
                className="w-full text-center text-xs uppercase tracking-widest text-[#1D2743] hover:text-wood-900 font-medium py-1"
              >
                View Full Product Details →
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
