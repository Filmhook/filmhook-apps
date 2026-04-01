import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, View } from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { getImageMetaData } from 'react-native-compressor';

const DEFAULT_MAX_H = 45;
const DEFAULT_MIN_H = 10;
const DEFAULT_MAX_W = 65;
const DEFAULT_MIN_W = 35;

// ─── extractImageMeta ─────────────────────────────────────────────────────────
// Call BEFORE sending/uploading. Reads EXIF from the local path, corrects
// iOS orientation-swap bug, and returns pre-computed layout dims.
// Falls back to Image.getSize if metadata read fails.
// ─────────────────────────────────────────────────────────────────────────────
export const extractImageMeta = async (
  filePath,
  { maxHeight = DEFAULT_MAX_H, minHeight = DEFAULT_MIN_H,
    maxWidth  = DEFAULT_MAX_W, minWidth  = DEFAULT_MIN_W } = {},
) => {
  const MAX_H = responsiveHeight(maxHeight);
  const MIN_H = responsiveHeight(minHeight);
  const MAX_W = responsiveWidth(maxWidth);
  const MIN_W = responsiveWidth(minWidth);

  const computeLayout = (naturalW, naturalH) => {
    const isLandscape = naturalW >= naturalH;
    let calcW, calcH;
    if (isLandscape) {
      calcW = MAX_W;
      calcH = (naturalH / naturalW) * calcW;
      if (calcH > MAX_H) { calcH = MAX_H; calcW = (naturalW / naturalH) * calcH; }
      if (calcH < MIN_H)   calcH = MIN_H;
    } else {
      calcH = MAX_H;
      calcW = (naturalW / naturalH) * calcH;
      if (calcW > MAX_W) { calcW = MAX_W; calcH = (naturalH / naturalW) * calcW; }
      if (calcW < MIN_W)   calcW = MIN_W;
    }
    return { imageWidth: Math.round(calcW), imageHeight: Math.round(calcH) };
  };

  try {
    const meta = await getImageMetaData(filePath);
    let naturalW = meta.ImageWidth  ?? meta.width  ?? 0;
    let naturalH = meta.ImageHeight ?? meta.height ?? 0;

    // Fix swapped dims caused by EXIF orientation 5–8 (portrait shots on iOS)
    const orientation = meta.Orientation ?? 1;
    if (orientation >= 5 && orientation <= 8) [naturalW, naturalH] = [naturalH, naturalW];

    if (!naturalW || !naturalH) throw new Error('No dimensions in metadata');

    return { ...computeLayout(naturalW, naturalH), naturalWidth: naturalW, naturalHeight: naturalH, orientation };
  } catch (err) {
    console.warn('[extractImageMeta] fallback to Image.getSize:', err?.message);
    return new Promise((resolve) => {
      Image.getSize(
        filePath,
        (w, h) => resolve({ ...computeLayout(w, h), naturalWidth: w, naturalHeight: h, orientation: 1 }),
        ()    => resolve({ imageWidth: Math.round(MAX_W), imageHeight: Math.round(MAX_H / 2), naturalWidth: 0, naturalHeight: 0, orientation: 1 }),
      );
    });
  }
};

// ─── SmartImage ───────────────────────────────────────────────────────────────
// Two rendering modes:
//  1. FAST  — pass imageWidth + imageHeight from extractImageMeta() → zero async at render
//  2. LAZY  — no dims provided → falls back to Image.getSize (for server-loaded messages)
// ─────────────────────────────────────────────────────────────────────────────
const SmartImage = ({
  uri,
  imageWidth, imageHeight,       // pre-computed from extractImageMeta
  maxHeight = DEFAULT_MAX_H, minHeight = DEFAULT_MIN_H,
  maxWidth  = DEFAULT_MAX_W, minWidth  = DEFAULT_MIN_W,
  resolution   = 2,
  borderRadius = 12,
  style,
  ...rest
}) => {
  const [computedSize, setComputedSize] = useState(null);

  const MAX_H = responsiveHeight(maxHeight);
  const MIN_H = responsiveHeight(minHeight);
  const MAX_W = responsiveWidth(maxWidth);
  const MIN_W = responsiveWidth(minWidth);

  const hasPrecomputed = imageWidth != null && imageHeight != null;

  useEffect(() => {
    if (hasPrecomputed || !uri) return;
    Image.getSize(
      uri,
      (naturalW, naturalH) => {
        const isLandscape = naturalW >= naturalH;
        let calcW, calcH;
        if (isLandscape) {
          calcW = MAX_W; calcH = (naturalH / naturalW) * calcW;
          if (calcH > MAX_H) { calcH = MAX_H; calcW = (naturalW / naturalH) * calcH; }
          if (calcH < MIN_H)   calcH = MIN_H;
        } else {
          calcH = MAX_H; calcW = (naturalW / naturalH) * calcH;
          if (calcW > MAX_W) { calcW = MAX_W; calcH = (naturalH / naturalW) * calcW; }
          if (calcW < MIN_W)   calcW = MIN_W;
        }
        setComputedSize({ width: Math.round(calcW), height: Math.round(calcH) });
      },
      (err) => {
        console.warn('[SmartImage] getSize error:', err);
        setComputedSize({ width: Math.round(MAX_W), height: Math.round(MAX_H / 2) });
      },
    );
  }, [uri, hasPrecomputed]);

  const layoutW = hasPrecomputed ? imageWidth  : computedSize?.width;
  const layoutH = hasPrecomputed ? imageHeight : computedSize?.height;

  if (!layoutW || !layoutH) {
    return (
      <View style={[{ width: MAX_W, height: MIN_H * 2, borderRadius,
        backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' }, style]}>
        <ActivityIndicator size="small" color="#999" />
      </View>
    );
  }

  return (
    <Image
      source={{ uri, width: layoutW * resolution, height: layoutH * resolution }}
      style={[{ width: layoutW, height: layoutH, borderRadius }, style]}
      resizeMode="cover"
      {...rest}
    />
  );
};

export default SmartImage;