import { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Modal from 'react-native-modal';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Images } from '../../constants/assetsImports';
import globals from './../../styles/globalStyles';


const Post_input = () => {
  const [visible, setVisible] = useState(false);
  const [textstory, setTextstory] = useState('');
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [postVisibility, setPostVisibility] = useState('public');

  const handleFocus = () => {
    setVisible(!visible);
  };

  const showDropdown = () => {
    setIsDropdownVisible(true);
  };

  const hideDropdown = () => {
    setIsDropdownVisible(false);
  };

  const selectVisibility = value => {
    setPostVisibility(value);
    hideDropdown();
  };

  const renderDropdownItem = ({ item }) => (
    <TouchableOpacity onPress={() => selectVisibility(item.value)} style={globals.p_0}>
      <Text>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <View style={[styles.card, styles.shadowProp]}>
        <Pressable onPress={handleFocus}>
          <View >
            <TextInput
              placeholder="What is in your mind?"
              showSoftInputOnFocus={false}
              placeholderTextColor={'gray'}
              style={{ left: responsiveWidth(1), fontSize: responsiveFontSize(2.5) }}
            />
          </View>
        </Pressable>

        <TouchableOpacity
          style={styles.imageContainer}
        >
          <Image
            source={Images.mic_icon}
            style={globals.width_height_full}
            resizeMode="stretch"
          />
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.postButtonContainer}
      >
        <Text style={styles.postText}>Post</Text>
      </TouchableOpacity>

      {/* this modal for type post and post cancel icon */}
      <Modal
        isVisible={visible}
        onBackdropPress={() => setVisible(false)}
        backdropTransitionInTiming={500}
        animationIn={'fadeIn'}
        animationOut={'fadeOut'}
        backdropOpacity={0.5}
      >
        <View style={styles.container}>
          <View style={styles.inputWrapper}>
            <TextInput
              value={textstory}
              placeholder="Write your caption..."
              multiline
              onChangeText={e => setTextstory(e)}
              style={styles.textInput}
            />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={() => setVisible(!visible)}
              style={styles.blackButton}
            >
              <Text style={styles.whiteText}>Cancel</Text>
            </TouchableOpacity>

            {/* Custom dropdown for post visibility */}
            <TouchableOpacity
              onPress={isDropdownVisible ? hideDropdown : showDropdown}
              style={styles.outlineButton}
            >
              <Text style={styles.boldText}>{postVisibility}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              // onPress={handlePost}
              style={styles.blackButton}
            >
              <Text style={styles.whiteText}>Post</Text>
            </TouchableOpacity>
          </View>
        </View>

      </Modal>
      {/* this modal for type post and post cancel icon */}

      {/* Modal for dropdown options */}
      <Modal
        isVisible={isDropdownVisible}
        onBackdropPress={hideDropdown}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        style={globals.m_0}
      >
        <View
          style={styles.flatListContainer}
        >
          <FlatList
            data={[
              { label: 'Public', value: 'public' },
              { label: 'Private', value: 'private' },
            ]}
            keyExtractor={item => item.value}
            renderItem={renderDropdownItem}
          />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  flatListContainer: {
    backgroundColor: '#ffffff',
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(2),
    borderWidth: responsiveWidth(0.2),
    width: responsiveWidth(70),
    alignSelf: 'center',
  },
  postText: { color: 'white', fontSize: responsiveFontSize(2.3) },
  postButtonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
    height: responsiveHeight(4),
    width: responsiveWidth(14),
    borderRadius: responsiveHeight(1),
    top: responsiveHeight(2.5),
    right: responsiveWidth(4.5),
  },
  imageContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(3),
    position: 'absolute',
    left: responsiveWidth(55),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: responsiveWidth(2),
    width: responsiveWidth(65),
    right: responsiveWidth(6.5),
    height: responsiveHeight(7),
    // backgroundColor: 'white',
    top: responsiveHeight(1),
  },
  shadowProp: {
    shadowColor: 'black',
    shadowOffset: { width: -2, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 3,
    elevation: 0,
  },

  container: {
    backgroundColor: '#ffffff',
    height: responsiveHeight(25),
    borderRadius: responsiveWidth(2),
    width: responsiveWidth(85),
    marginLeft: responsiveWidth(2),
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: responsiveWidth(12),
    marginTop: responsiveHeight(3),
  },

  textInput: {
    borderWidth: responsiveWidth(0.3),
    width: responsiveWidth(65),
    borderRadius: responsiveWidth(3),
    height: responsiveHeight(12),
    overflow: 'scroll',
  },

  buttonRow: {
    width: responsiveWidth(65),
    marginTop: responsiveHeight(1.4),
    flexDirection: 'row',
    left: responsiveWidth(12),
    justifyContent: 'space-around',
  },

  blackButton: {
    width: responsiveWidth(20),
    height: responsiveHeight(4),
    backgroundColor: '#000000',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
  },

  outlineButton: {
    height: responsiveHeight(4),
    width: responsiveWidth(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: responsiveWidth(2),
  },

  whiteText: {
    color: '#ffffff',
    fontWeight: '600',
  },

  boldText: {
    fontWeight: '600',
  },
});

export default Post_input;
