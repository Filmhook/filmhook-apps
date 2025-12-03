import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

const UserCart = ({ size, styles }) => {
  return (
    <View style={styles}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M22 10L20.6667 14.1667M20.6667 14.1667L18.8 20H11.6L10 14.1667H20.6667Z"
          stroke="#00A2E8"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M15.5 21.51L15.51 21.4989"
          stroke="#00A2E8"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M18.5 21.51L18.51 21.4989"
          stroke="#00A2E8"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z"
          stroke="#00A2E8"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M2 18C2 14.134 5.04257 11 8.79576 11C10.3831 11 11.8433 11.5606 13 12.5"
          stroke="#00A2E8"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
};

export default UserCart;
