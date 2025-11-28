import React from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Feather } from '@react-native-vector-icons/feather';
import FastImage from '@d11/react-native-fast-image';
import { Images } from '../../../../src/constants/assetsImports';
import { useNavigation } from '@react-navigation/native';

export default function LinkHeader() {
  const { width } = useWindowDimensions();
  const navigation = useNavigation();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderTopWidth: 0.5,
        borderBottomWidth: 0.5,
        borderColor: '#ddd',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        <FastImage
          source={Images.linklight}
          resizeMode={FastImage.resizeMode.contain}
          style={{
            width: width * 0.08,
            height: width * 0.08,
          }}
        />
        <Text
          style={{
            marginLeft: 8,
            fontSize: 16,
            fontWeight: '700',
            color: 'black',
          }}
        >
          Link
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
          flex: 2,
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: 'white',
            padding: 8,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 3,
            elevation: 3,
          }}
        >
          <Feather name="bookmark" size={20} color="#007AFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('CreateLinkPost')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flexShrink: 1,
          }}
        >
          <Text
            style={{
              color: '#007AFF',
              fontSize: 15,
              fontWeight: '600',
              marginRight: 8,
              flexShrink: 1,
              flexWrap: 'wrap',
              padding: 15,
            }}
            numberOfLines={1}
          >
            Post a Link here
          </Text>

          <FastImage
            source={Images.write_icon_148501_removebg}
            style={{
              width: width * 0.06,
              height: width * 0.06,
            }}
            resizeMode={FastImage.resizeMode.contain}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}
