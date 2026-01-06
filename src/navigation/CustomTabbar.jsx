// ==================== components/CustomTabBar.jsx ====================
import { CommonActions } from '@react-navigation/native';
import React, { useCallback, useContext, useRef } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';

import { useProfilePicture } from '../hooks/useProfilePicture';
import { ThemeContext } from '../theme/ThemeProvider';
import { getUserId } from '../utils/utils';
import ProfileTab from './ProfileTab';
import TabIcon from './TabIcon';

const CustomTabBar = ({ state, descriptors, navigation, tabConfig }) => {
    const { backgroundColor, color, borderColor } = useContext(ThemeContext);
    const { filePath } = useProfilePicture();
    const animationRefs = useRef([]);

    const handleTabPress = useCallback(
        async (route, index) => {
            const tabInfo = tabConfig[index];
            const isProfileTab = tabInfo?.isProfile;

            // If this is the profile tab, navigate with params
            if (isProfileTab) {
                const userId = await getUserId();
                navigation.navigate('ProfileRoot', { userId });
                // optionally trigger animation
                if (animationRefs.current[index]) {
                    animationRefs.current[index].animate(
                        {
                            0: { scale: 0.8, rotate: '0deg', opacity: 0.7 },
                            0.3: { scale: 1.2, rotate: '10deg', opacity: 1 },
                            0.6: { scale: 1.1, rotate: '-10deg', opacity: 1 },
                            1: { scale: 1, rotate: '0deg', opacity: 1 },
                        },
                        600
                    );
                }
                return;
            }

            const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
            });

            if (!event.defaultPrevented) {
                navigation.dispatch(
                    CommonActions.navigate({
                        name: route.name,
                        merge: true,
                    })
                );

                // Trigger animation
                if (animationRefs.current[index]) {
                    animationRefs.current[index].animate(
                        {
                            0: { scale: 0.8, rotate: '0deg', opacity: 0.7 },
                            0.3: { scale: 1.2, rotate: '10deg', opacity: 1 },
                            0.6: { scale: 1.1, rotate: '-10deg', opacity: 1 },
                            1: { scale: 1, rotate: '0deg', opacity: 1 },
                        },
                        600
                    );
                }
            }
        },
        [navigation]
    );

    const styles = getStyles(backgroundColor, color, borderColor);

    return (
        <View style={styles.tabBar}>
            {state.routes.map((route, index) => {
                const isFocused = state.index === index;
                const tabInfo = tabConfig[index];
                const isProfileTab = tabInfo?.isProfile;

                return (
                    <TouchableOpacity
                        key={route.key}
                        accessibilityRole="button"
                        accessibilityState={isFocused ? { selected: true } : {}}
                        onPress={() => handleTabPress(route, index)}
                        style={[
                            styles.tabIconContainer,
                            // eslint-disable-next-line react-native/no-inline-styles
                            isFocused && {
                                backgroundColor: backgroundColor === '#FFFFFF' ? 'gray' : 'white',
                                borderRadius: 10,
                            },
                        ]}
                    >
                        {isProfileTab ? (
                            <ProfileTab
                                focused={isFocused}
                                filePath={filePath}
                                animationRef={(ref) => (animationRefs.current[index] = ref)}
                            />
                        ) : (
                            <TabIcon
                                icon={tabInfo?.icon}
                                focused={isFocused}
                                animationRef={(ref) => (animationRefs.current[index] = ref)}
                            />
                        )}
                        {isFocused && <View style={styles.underline} />}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const getStyles = (backgroundColor, color, borderColor) =>
    StyleSheet.create({
        tabBar: {
            height: responsiveHeight(7.5),
            backgroundColor,
            borderTopLeftRadius: responsiveWidth(5),
            borderTopRightRadius: responsiveWidth(5),
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            overflow: 'hidden',
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        tabIconContainer: {
            width: responsiveWidth(15.5),
            height: responsiveHeight(6),
            alignItems: 'center',
            justifyContent: 'center',
        },
        underline: {
            width: responsiveWidth(9),
            height: 2,
            backgroundColor: 'blue',
            position: 'absolute',
            bottom: 0,
        },
    });

export default React.memo(CustomTabBar);
