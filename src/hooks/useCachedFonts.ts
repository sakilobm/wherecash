import { useEffect, useState } from 'react';
import * as Font from 'expo-font';
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import { Poppins_800ExtraBold } from '@expo-google-fonts/poppins/800ExtraBold';

interface UseCachedFontsReturn {
  fontsLoaded: boolean;
  fontError: Error | null;
}

export function useCachedFonts(): UseCachedFontsReturn {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [fontError, setFontError] = useState<Error | null>(null);

  useEffect(() => {
    Font.loadAsync({
      Poppins_400Regular,
      Poppins_500Medium,
      Poppins_600SemiBold,
      Poppins_700Bold,
      Poppins_800ExtraBold,
    })
      .then(() => setFontsLoaded(true))
      .catch((err: Error) => setFontError(err));
  }, []);

  return { fontsLoaded, fontError };
}
