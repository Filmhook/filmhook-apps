import AsyncStorage from '@react-native-async-storage/async-storage';
import AntDesign from '@react-native-vector-icons/ant-design';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Image, Modal, StyleSheet, ToastAndroid } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
const InfoItem = ({ label, value, icon, isImage = false, color, bg, onPress, iconType }) => (
    <TouchableOpacity style={styles.infoRow} activeOpacity={0.7} onPress={onPress}>

        <View style={[styles.iconBox, { backgroundColor: bg }]}>

            {isImage ? (
                <Image
                    source={icon}
                    style={styles.customIcon}
                    resizeMode="contain"
                />
            ) : iconType === 'ant' ? (
                <AntDesign name={icon} size={18} color={color} />
            ) : (
                <Feather name={icon} size={18} color={color} />
            )}
        </View>

        <View style={{ flex: 1, }}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value || 'N/A'}</Text>
        </View>

    </TouchableOpacity>
);

const Section = ({ title, count, children, color, icon, iconBg, isImage }) => (
    <View style={styles.section}>

        <View style={styles.sectionHeader}>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>

                <View style={[styles.sectionIconBox, { backgroundColor: iconBg }]}>

                    {isImage ? (
                        <Image source={icon} style={styles.sectionIconImage} />
                    ) : (
                        <Feather name={icon} size={16} color={color} />
                    )}

                </View>

                <Text style={[styles.sectionTitle, { color, marginLeft: 8 }]}>
                    {title}
                </Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={[styles.countBox, { backgroundColor: `${color}20` }]}>
                    <Text style={{ color }}>{count} items</Text>
                </View>

                <Feather name="chevron-right" size={18} color={color} style={{ marginLeft: 6 }} />
            </View>

        </View>

        {children}
    </View>
);
const Myprofiledetails = () => {
    const [industryModal, setIndustryModal] = useState(false);
    const [professionModal, setProfessionModal] = useState(false);
    const [outIndustryModal, setOutIndustryModal] = useState(false);
    const [educationModal, setEducationModal] = useState(false);
    const theme = useContext(ThemeContext)
    const navigation = useNavigation();
    const [userLoading, setUserLoading] = useState(true);
    const [data, setData] = useState('');
    const user = data || {};
    const [profilePic, setProfilePic] = useState(null);
    const [industryList, setIndustryList] = useState([]);
    const [industryLoading, setIndustryLoading] = useState(false);
    const [workData, setWorkData] = useState([]);
    const [workLoading, setWorkLoading] = useState(false);
    const [professionList, setProfessionList] = useState([]);
    const [professionLoading, setProfessionLoading] = useState(false);
    const pickImage = async () => {
        try {
            const image = await ImagePicker.openPicker({
                width: 300,
                height: 300,
                cropping: true, // ✅ enables crop
                compressImageQuality: 0.8,
                mediaType: 'photo',
            });

            console.log('Selected Image:', image);

            // convert to required format
            const selectedImage = {
                uri: image.path,
                type: image.mime,
                name: `profile.${image.mime.split('/')[1]}`,
            };

            uploadProfileImage(selectedImage);

        } catch (error) {
            console.log('Image pick cancelled or error:', error);
        }
    };

    const uploadProfileImage = async (selectedImage) => {
        if (!selectedImage) return;

        try {
            const id = await AsyncStorage.getItem('userId');

            const formData = new FormData();
            formData.append('userId', id);

            formData.append('profilePhoto.files', {
                uri: selectedImage.uri,
                type: selectedImage.type,
                name: selectedImage.name,
            });

            formData.append('profilePhoto.description', 'Profile Pic');

            const response = await privateAPI.post(
                'user/saveProfilePhoto',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.data?.status === 1) {
                const newProfilePic = response.data.data.filePath;

                setProfilePic(newProfilePic);

                await AsyncStorage.setItem('profilePic', newProfilePic);

                ToastAndroid.show('Profile updated successfully', ToastAndroid.SHORT);
            }

        } catch (error) {
            console.log(error);

            ToastAndroid.show('Upload failed', ToastAndroid.SHORT);
        }
    };
    useEffect(() => {
        if (data?.profilePicOutput?.filePath) {
            setProfilePic(data.profilePicOutput.filePath);
        }
    }, [data]);

    const fetchUserData = async () => {
        try {
            setUserLoading(true);

            const userId = await AsyncStorage.getItem('userId');

            const response = await privateAPI.get(
                `user/getUserByUserId?userId=${userId}`
            );

            if (response.data?.status === 1) {
                setData(response.data.data);
            }

        } catch (error) {
            console.log('API Error:', error);
            ToastAndroid.show('Failed to load profile', ToastAndroid.SHORT);
        } finally {
            setUserLoading(false);
        }
    };

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchIndustryData = async () => {
        try {
            setIndustryLoading(true);

            const userId = await AsyncStorage.getItem('userId');

            const response = await privateAPI.get(
                `industryUser/getIndustryByuserId?userId=${userId}`
            );

            if (response.data) {
                setIndustryList(response.data.industryData || []);
            }

        } catch (error) {
            console.log('Industry API Error:', error);
            ToastAndroid.show('Failed to load industries', ToastAndroid.SHORT);
        } finally {
            setIndustryLoading(false);
        }
    };

    const fetchWorkExperience = async () => {
        try {
            setWorkLoading(true);

            const userId = await AsyncStorage.getItem('userId');

            const response = await privateAPI.get(
                `/api/user-work-experience/${userId}`
            );

            if (response.data?.status === 1) {
                setWorkData(response.data.data || []);
            }

        } catch (error) {
            console.log('Work API Error:', error);
            ToastAndroid.show('Failed to load work data', ToastAndroid.SHORT);
        } finally {
            setWorkLoading(false);
        }
    };

    const fetchProfessionData = async () => {
        try {
            setProfessionLoading(true);

            const userId = await AsyncStorage.getItem('userId');

            const response = await privateAPI.post(
                `industryUser/getIndustryUserPermanentDetails?userId=${userId}`
            );

            if (response.data) {
                setProfessionList(response.data || []);
            }

        } catch (error) {
            console.log('Profession API Error:', error);
            ToastAndroid.show('Failed to load professions', ToastAndroid.SHORT);
        } finally {
            setProfessionLoading(false);
        }
    };

    const getAvatarColor = (name = '') => {
        const colors = [
            '#f44336', '#e91e63', '#9c27b0', '#572f9c',
            '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
            '#009688', '#4caf50', '#8bc34a', '#cddc39',
            '#ffc107', '#ff9800', '#ff5722'
        ];

        let sum = 0;
        for (let i = 0; i < name.length; i++) {
            sum += name.charCodeAt(i);
        }

        return colors[sum % colors.length];
    };


    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Feather name="arrow-left" size={22} color={theme.color} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Profile Details</Text>

                <View style={{ width: 22 }} />
            </View>

            {/* PROFILE CARD */}
            <View style={styles.profileCard}>
                <View style={styles.profileRow}>

                    <View style={styles.avatarWrapper}>
                        {profilePic ? (
                            <Image
                                source={{ uri: profilePic }}
                                style={styles.avatar}
                            />
                        ) : (
                            <View
                                style={[
                                    styles.avatar,
                                    {
                                        backgroundColor: getAvatarColor(data?.name || ''),
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    },
                                ]}
                            >
                                <Text style={styles.avatarText}>
                                    {data?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </Text>
                            </View>
                        )}
                        <TouchableOpacity onPress={pickImage}>
                            <View style={styles.camera}>
                                <Feather name="camera" size={14} color="#fff" />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={{ flex: 1, marginLeft: 15 }}>
                        <Text style={styles.name}>{data.name}</Text>

                        <View style={styles.badge}>
                            <Feather name="user" size={12} color="#07a4f5" />
                            <Text style={styles.badgeText}>{data.userType}</Text>
                        </View>

                        <Text style={styles.subtitle}>
                            Manage your personal information and preferences
                        </Text>
                    </View>
                </View>
            </View>


            <Section
                title="BIOGRAPHY"
                count={6}
                color='#07a4f5'
                icon="file-text"
            >
                <View style={styles.row}>
                    <InfoItem label="Name" value={data?.name} icon={Images.profile3d} isImage color='#07a4f5' />
                    <InfoItem label="ID Number" value={data?.filmHookCode} icon="idcard"
                        iconType="ant" color="#3b82f6" />
                </View>

                <View style={styles.row}>
                    <InfoItem label="Date of Birth" value={data?.dob} icon={Images.Dob_IconNew} isImage color="#22c55e" />
                    <InfoItem label="Gender" value={data?.gender} icon={Images.Gender_IconNew} isImage color="#8b5cf6" />
                </View>

                <View style={styles.row}>
                    <InfoItem label="Country" value={data?.country} icon={Images.hometown_iconNew} isImage color="#f97316" />
                    <InfoItem label="Created On" value={data?.createdOn?.split('T')[0]} icon="alert-circle" color='#07a4f5' />
                </View>
            </Section>

            {/* PROFESSIONAL */}
            <Section
                title="PROFESSIONAL DETAILS"
                count={4}
                color='#07a4f5'
                icon="briefcase"
            >

                <View style={styles.row}>
                    <InfoItem
                        label="Profession"
                        value="Actor / Director"
                        icon="briefcase"
                        color="#07a4f5"
                        onPress={() => {
                            setProfessionModal(true);
                            fetchProfessionData();
                        }}
                    />

                    <InfoItem
                        label="Out of Industry"
                        value="Business / IT"
                        icon={Images.ProfessionoutofIndustry}
                        isImage
                        color='#07a4f5'
                        onPress={() => {
                            setOutIndustryModal(true);
                            fetchWorkExperience();
                        }}

                    />
                </View>

                <View style={styles.row}>
                    <InfoItem
                        label="Industry"
                        value="Film / TV / OTT"
                        icon="film"
                        color='#07a4f5'
                        onPress={() => {
                            setIndustryModal(true);
                            fetchIndustryData();
                        }}
                    />

                    <InfoItem
                        label="Education"
                        value="Degree"
                        icon="book"
                        color='#07a4f5'
                        onPress={() => setEducationModal(true)}
                    />
                </View>

            </Section>

            {/* BODY */}
            <Section
                title="BODY MEASUREMENT"
                count={7}
                color="#07a4f5"
                icon="activity"
            >
                <View style={styles.row}>
                    <InfoItem
                        label="Height"
                        value={data?.height ? `${data.height} ${data?.heightUnit || ''}` : 'N/A'}
                        icon={Images.Height_iconNew}
                        isImage
                        color="#07a4f5"
                    />

                    <InfoItem
                        label="Weight"
                        value={data?.weight ? `${data.weight} ${data?.weightUnit || ''}` : 'N/A'}
                        icon={Images.Weight_iconNew}
                        isImage
                        color="#07a4f5"
                    />

                    <InfoItem
                        label="Skin Tone"
                        value={data?.skinTone || 'N/A'}
                        icon={Images.skin_tone_iconNew}
                        isImage
                        color="#07a4f5"
                    />
                </View>

                <View style={styles.row}>
                    <InfoItem
                        label="Hair"
                        value={data?.hairColor || 'N/A'}
                        icon={Images.Hair_ColourNew}
                        isImage
                        color="#07a4f5"
                    />

                    {data?.gender === 'Female' ? (
                        <>
                            <InfoItem label="Bust" value={data?.bust || 'N/A'} />
                            <InfoItem label="Waist" value={data?.waistSize || 'N/A'} />
                        </>
                    ) : (
                        <>
                            <InfoItem label="Chest" value={data?.chestSize || 'N/A'} />
                            <InfoItem label="Waist" value={data?.waistSize || 'N/A'} />
                        </>
                    )}
                </View>

                {/* SECOND ROW */}
                <View style={styles.row}>
                    {data?.gender === 'Female' ? (
                        <InfoItem label="Hip" value={data?.hip || 'N/A'} />
                    ) : (
                        <InfoItem label="Biceps" value={data?.bicepsSize || 'N/A'} />
                    )}
                </View>
            </Section>

            <Section
                title="PERSONAL INFORMATION"
                count={4}
                color="#07a4f5"
                icon="shield"
            >
                <View style={styles.row}>
                    <InfoItem
                        label="Religion"
                        value={data?.religion || 'N/A'}
                        icon="user"
                        color="#07a4f5"
                    />

                    <InfoItem
                        label="Marital"
                        value={data?.maritalStatus || 'N/A'}
                        icon="heart"
                        color="#07a4f5"
                    />
                </View>

                <View style={styles.row}>
                    <InfoItem
                        label="Spouse"
                        value={data?.spouseName || 'N/A'}
                        icon="user"
                        color="#07a4f5"
                    />

                    <InfoItem
                        label="Children"
                        value={data?.childrenNames || 'N/A'}
                        icon="users"
                        color="#07a4f5"
                    />
                </View>
            </Section>

            {/* FOOTER */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    🔒 Your information is private and secure
                </Text>
            </View>

            <Modal
                animationType="slide"
                transparent={true}
                visible={industryModal}
                onRequestClose={() => setIndustryModal(false)}
                statusBarTranslucent={true}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPressOut={() => setIndustryModal(false)}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.bottomSheet}
                    >
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <Text style={styles.modalTitle}>Industry</Text>

                            {industryLoading ? (
                                <Text>Loading...</Text>
                            ) : industryList.length === 0 ? (
                                <Text>No Data Found</Text>
                            ) : (
                                industryList.map((item, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={styles.option}
                                        onPress={() => {
                                            console.log(item);
                                            setIndustryModal(false);
                                        }}
                                    >
                                        <View style={styles.rowContainer}>
                                            {/* IMAGE */}
                                            <Image
                                                source={{ uri: item.image }}
                                                style={styles.image}
                                            />
                                            {/* NAME */}
                                            <Text style={styles.optionText}>{item.industryName}</Text>
                                        </View>
                                    </TouchableOpacity>
                                ))
                            )}
                        </ScrollView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            <Modal
                visible={professionModal}
                transparent
                animationType="slide"
                onRequestClose={() => setProfessionModal(false)}
                statusBarTranslucent={true}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPressOut={() => setProfessionModal(false)}
                >
                    <View style={styles.bottomSheet}>

                        <Text style={styles.modalTitle}>Profession</Text>

                        {professionLoading ? (
                            <Text>Loading...</Text>
                        ) : professionList.length === 0 ? (
                            <Text>No Data Found</Text>
                        ) : (
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={styles.scrollContent}
                            >
                                {professionList.map((platform, pIndex) => (
                                    <View key={pIndex} style={styles.card}>

                                        {/* 🔥 PLATFORM + FILM COUNT */}
                                        <Text style={styles.filmText}>
                                            🎬 {platform.platformName || 'N/A'} • {platform.filmCount ?? '0'} Films
                                        </Text>

                                        {/* INDUSTRY */}
                                        <Text style={styles.infoText}>
                                            Industry: {platform.industries?.[0]?.industryName || 'N/A'}
                                        </Text>

                                        {/* PROFESSIONS */}
                                        {platform.professions?.map((prof, index) => (
                                            <View key={index} style={styles.professionContainer}>

                                                <Text style={styles.infoText}>
                                                    Profession: {prof.professionName || 'N/A'}
                                                </Text>

                                                {/* SUB PROFESSIONS */}
                                                {prof.subProfessions?.map((sub, i) => (
                                                    <Text key={i} style={styles.subText}>
                                                        • {sub.subProfessionName || 'N/A'}
                                                    </Text>
                                                ))}
                                            </View>
                                        ))}

                                        {/* SALARY */}
                                        <Text style={styles.salaryText}>
                                            💰 Salary: {platform.dailySalary ?? 'N/A'}
                                        </Text>

                                    </View>
                                ))}
                            </ScrollView>
                        )}

                    </View>
                </TouchableOpacity>
            </Modal>
            <Modal
                visible={outIndustryModal}
                transparent
                animationType="slide"
                onRequestClose={() => setOutIndustryModal(false)}
                statusBarTranslucent={true}
            >
                <TouchableOpacity
                    style={styles.overlay}
                    activeOpacity={1}
                    onPressOut={() => setOutIndustryModal(false)}
                >
                    <View style={styles.bottomSh}>

                        {/* TITLE */}
                        <Text style={styles.title}>Out of Industry Details</Text>

                        {/* 🔥 CONTENT AREA */}
                        {workLoading ? (
                            <Text style={styles.centerText}>
                                Loading...
                            </Text>
                        ) : workData.length === 0 ? (
                            <Text style={styles.centerText}>
                                No Work Experience Found
                            </Text>
                        ) : (
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={styles.scrollContent}
                            >
                                {workData.map((item, index) => (
                                    <View
                                        key={item.id || index}
                                        style={styles.workItem}
                                    >
                                        <View style={styles.field}>
                                            <Text style={styles.labelout}>Company Name</Text>
                                            <Text style={styles.valueout}>{item.companyName}</Text>
                                        </View>

                                        <View style={styles.field}>
                                            <Text style={styles.labelout}>Designation</Text>
                                            <Text style={styles.valueout}>{item.designation}</Text>
                                        </View>

                                        <View style={styles.field}>
                                            <Text style={styles.labelout}>Company Location</Text>
                                            <Text style={styles.valueout}>{item.companyLocation}</Text>
                                        </View>

                                        <View style={styles.field}>
                                            <Text style={styles.labelout}>Start Date</Text>
                                            <Text style={styles.valueout}>{item.startDate}</Text>
                                        </View>

                                        <View style={styles.field}>
                                            <Text style={styles.labelout}>End Date</Text>
                                            <Text style={styles.valueout}>
                                                {item.currentlyWorking ? 'Present' : item.endDate}
                                            </Text>
                                        </View>

                                    </View>
                                ))}
                            </ScrollView>
                        )}

                    </View>
                </TouchableOpacity>
            </Modal>

            <Modal
                visible={educationModal}
                transparent
                animationType="slide"
                onRequestClose={() => setEducationModal(false)}
                statusBarTranslucent={true}
            >
                <TouchableOpacity
                    style={styles.overlay}
                    activeOpacity={1}
                    onPressOut={() => setEducationModal(false)}
                >
                    <View style={styles.bottomSheet}>

                        <Text style={styles.title}>Education Details</Text>

                        <View style={styles.field}>
                            <Text style={styles.labelout}>School</Text>
                            <Text style={styles.valueout}>
                                {data?.schoolName || 'N/A'}
                            </Text>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.labelout}>College</Text>
                            <Text style={styles.valueout}>
                                {data?.collegeName || 'N/A'}
                            </Text>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.labelout}>Qualification</Text>
                            <Text style={styles.valueout}>
                                {data?.qualification || 'N/A'}
                            </Text>
                        </View>

                    </View>
                </TouchableOpacity>
            </Modal>

        </ScrollView>
    );
};

export default Myprofiledetails;

const styles = StyleSheet.create({
    container: { flex: 1, },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
        flex: 1,
    },

    profileCard: {
        margin: 16,
        padding: 16,
        borderRadius: 20,
        elevation: 5,
    },

    profileRow: { flexDirection: 'row', alignItems: 'center' },

    avatarWrapper: { position: 'relative' },

    avatar: {
        width: 60,
        height: 60,
        borderRadius: 10,
        backgroundColor: '#3b82f6',
    },
    avatarText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },

    camera: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: "#07a4f5",
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },

    name: { fontSize: 18, fontWeight: '700' },

    badge: {
        flexDirection: 'row',
        padding: 4,
        borderRadius: 10,
        marginTop: 4,
        alignSelf: 'flex-start',
        alignItems: "center"
    },

    badgeText: { marginLeft: 4, color: '#07a4f5' },

    subtitle: { fontSize: 12, },

    section: {
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 16,
        padding: 12,
        elevation: 2
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },

    sectionTitle: { fontWeight: '700' },

    countBox: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },

    row: { flexDirection: 'row', marginBottom: 12, },

    infoRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 10,
        paddingVertical: 6,
    },

    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },

    label: { fontSize: 12, fontWeight: '600' },

    value: { fontSize: 10, },

    footer: {
        margin: 16,
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
    },

    footerText: { fontSize: 12 },
    sectionIconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    customIcon: {
        width: 20,
        height: 20,
    },
    sectionIconImage: {
        width: 16,
        height: 16,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        // backgroundColor: 'rgba(0,0,0,0.5)',
        elevation: 2
    },

    bottomSheet: {
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
    },

    modalTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
    },

    option: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    optionText: {
        fontSize: 14,
    },
    filmText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#07a4f5',
        marginBottom: 8,
    },

    infoText: {
        fontSize: 13,
        marginBottom: 4,
    },

    subText: {
        fontSize: 12,
        marginLeft: 10,
        marginTop: 2,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },

    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    field: {
        marginBottom: 12,
    },
    bottomSh: {
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
    },
    labelout: {
        fontSize: 15,
        fontWeight: '500',
    },
    valueout: {
        fontSize: 13,
    },
    rowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    image: {
        width: 30,
        height: 30,
        marginRight: 10,
        borderRadius: 6,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    card: {
        marginBottom: 15,
        padding: 15,
        borderRadius: 12,

        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    professionContainer: {
        marginTop: 6,
    },
    salaryText: {
        marginTop: 8,
    },
    centerText: {
        textAlign: 'center',
        marginTop: 20,
    },
    workItem: {
        marginBottom: 20,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
});