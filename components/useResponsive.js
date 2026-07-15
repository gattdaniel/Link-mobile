import { useWindowDimensions } from "react-native";

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  const wp = (percent) => (width * percent) / 100;
  const hp = (percent) => (height * percent) / 100;

  const isSmallDevice = width < 360;

  return { width, height, wp, hp, isSmallDevice };
};
