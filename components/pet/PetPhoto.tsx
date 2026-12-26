import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Image, type ImageStyle, type StyleProp, Text, View, type ViewStyle } from 'react-native';

import { COLORS, FONTS } from '@/constants/theme';
import { getPetPhotoUrl } from '@/services/storage.service';

interface PetPhotoProps {
  photoPath: string | null | undefined;
  petName: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
}

function isDirectUri(value: string): boolean {
  return /^(https?:|file:|data:|content:)/i.test(value);
}

export function PetPhoto({
  photoPath,
  petName,
  style,
  imageStyle,
  accessibilityLabel,
}: PetPhotoProps) {
  const [resolvedUri, setResolvedUri] = useState<string | null>(() =>
    photoPath && isDirectUri(photoPath) ? photoPath : null
  );

  useEffect(() => {
    let active = true;

    if (!photoPath) {
      setResolvedUri(null);
      return;
    }

    if (isDirectUri(photoPath)) {
      setResolvedUri(photoPath);
      return;
    }

    getPetPhotoUrl(photoPath)
      .then((signedUrl) => {
        if (active) setResolvedUri(signedUrl);
      })
      .catch(() => {
        if (active) setResolvedUri(null);
      });

    return () => {
      active = false;
    };
  }, [photoPath]);

  if (resolvedUri) {
    return (
      <View style={style}>
        <Image
          source={{ uri: resolvedUri }}
          style={[{ width: '100%', height: '100%' }, imageStyle]}
          resizeMode="cover"
          accessibilityLabel={accessibilityLabel ?? `${petName} photo`}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        {
          backgroundColor: COLORS.primaryLight,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        },
        style,
      ]}
    >
      <SymbolView
        name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
        size={28}
        tintColor={COLORS.primary}
      />
      <Text
        style={{
          fontFamily: FONTS.serif,
          fontSize: 18,
          color: COLORS.primary,
        }}
        numberOfLines={1}
      >
        {petName.charAt(0).toUpperCase() || 'P'}
      </Text>
    </View>
  );
}
