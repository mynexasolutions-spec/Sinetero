'use client'

import React, { useState, useMemo, useRef } from 'react'
import ProductBreadcrumbBar from './ProductBreadcrumbBar'
import ProductGallery from './ProductGallery'
import ProductDetailActions from './ProductDetailActions'
import ProductTabsSection from './ProductTabsSection'

export default function ProductViewSection({
  product,
  images,
  variants,
  information = [],
  categoryName,
  categoryId = 'hoodies',
  sizeChart = null,
  sizeGuide = null,
  reviews = [],
  currentUser = null,
  shipping = {},
}) {
  const uniqueColors = product.colors || []

  const [selectedColor, setSelectedColor] = useState(uniqueColors[0]?.name || '')
  const [wishlisted, setWishlisted] = useState(false)
  const wishlistRef = useRef(null)

  const [galleryIndex, setGalleryIndex] = useState(0)

  // Every colour's photos in one slider, in the same order as the colour buttons.
  // Photos without a colour come last.
  const gallery = useMemo(() => {
    const colors = product.colors || []
    const key = (value) => String(value || '').toLowerCase().trim()
    const list = (images || []).map((img) => ({
      url: img.image_url,
      color: colors.find((c) => key(c.name) === key(img.color_name))?.name || '',
    }))
    if (list.length === 0) return [{ url: '/images/fallback.svg', color: '' }]

    const rank = ({ color }) => {
      const position = colors.findIndex((c) => c.name === color)
      return position === -1 ? colors.length : position
    }
    return list.sort((a, b) => rank(a) - rank(b))
  }, [images, product.colors])

  const imageUrls = useMemo(() => gallery.map((item) => item.url), [gallery])

  // Picking a colour slides to its first photo, when it has one.
  const handleColorChange = (colorName) => {
    setSelectedColor(colorName)
    const first = gallery.findIndex((item) => item.color === colorName)
    if (first !== -1) setGalleryIndex(first)
  }

  // Sliding to another colour's photo picks that colour.
  const handleSlide = (index) => {
    setGalleryIndex(index)
    const color = gallery[index]?.color
    if (color) setSelectedColor(color)
  }

  // The cart shows the photo of the colour that was picked.
  const cartImage = gallery.find((item) => item.color === selectedColor)?.url || gallery[0].url

  // Combine information into specifications if not provided
  const combinedSpecs = useMemo(() => {
    if (product.specifications && product.specifications.length > 0) {
      return product.specifications
    }
    if (information && information.length > 0) {
      return information
    }
    return []
  }, [product.specifications, information])

  return (
    <div className="w-full">
      {/* 1. Breadcrumbs & Social Share Row */}
      <ProductBreadcrumbBar
        categoryName={categoryName}
        categoryId={categoryId}
        productName={product.name}
      />

      {/* 2. Main Product Showcase (Left: Gallery, Right: Details) */}
      <div className="grid w-full grid-cols-1 items-start gap-7 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-10 xl:gap-14">
        {/* Left Column: Vertical Gallery & Showcase */}
        <div className="w-full">
          <ProductGallery
            images={imageUrls}
            productName={product.name}
            badge={product.badge || undefined}
            selectedIndex={galleryIndex}
            onSelectIndex={handleSlide}
            wishlisted={wishlisted}
            onToggleWishlist={() => wishlistRef.current?.()}
          />
        </div>

        {/* Right Column: Product Info & Actions */}
        <div className="w-full">
          <ProductDetailActions
            product={{
              id: product.id,
              name: product.name,
              badge: product.badge,
              rating: product.rating,
              review_count: product.review_count,
              sold_count: product.sold_count,
              short_description: product.short_description,
              image_url: cartImage,
              category_name: categoryName,
              colors: uniqueColors,
              variants: variants,
              sizeChart: sizeChart,
              sizeGuide: sizeGuide,
            }}
            selectedColor={selectedColor}
            onColorChange={handleColorChange}
            shipping={shipping}
            wishlistRef={wishlistRef}
            onWishlistChange={setWishlisted}
          />
        </div>
      </div>

      {/* 3. Tabs: details, fabric and care, delivery, reviews */}
      <ProductTabsSection
        productId={product.id}
        productName={product.name}
        description={product.description || undefined}
        features={product.features}
        specifications={combinedSpecs}
        reviews={reviews}
        shipping={shipping}
        currentUser={currentUser}
      />
    </div>
  )
}
