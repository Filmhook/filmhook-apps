import { Ionicons } from '@react-native-vector-icons/ionicons';
import React, { useContext, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet } from 'react-native';
import {
  responsiveFontSize
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';

const BORDER_COLOR = '#ddd';
const PADDING = 10;

const SectionHeader = ({ title }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

const AuditionPostCard = ({ data }) => {

  const [countObject, setCountObject] = useState({});
  const theme = useContext(ThemeContext);

  function formatExpiry(expiryTime) {
    if (!expiryTime) return '';
    const str = expiryTime.toString();
    if (str.includes('-') || str.includes('/')) {
      const sep = str.includes('-') ? '-' : '/';
      const parts = str.split(sep);
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    if (str.length === 8) {
      return `${str.slice(6, 8)}-${str.slice(4, 6)}-${str.slice(0, 4)}`;
    }
    return str;
  }

  useEffect(() => {
    const fetchCounts = async () => {
      const response = await privateAPI.get(
        `/audition/AuditionCompanyPostCounts?companyId=${data[0].companyId}&professionId=${data[0].teamNeeds[0].professionId}`,
      );
      setCountObject(response.data);
    };

    fetchCounts();
  }, [data]);
  return (
    <ScrollView contentContainerStyle={styles.ScrollView}>
      <View style={styles.bannerContainer}>
        <Image
          source={
            data?.[0]?.logoFiles?.[0]?.filePath
              ? { uri: data[0].logoFiles[0].filePath }
              : Images.Audition_announcements
          }
          style={styles.bannerImage}
          resizeMode="cover"
        />

        <View style={styles.topRow} themed={false}>
          <View style={styles.sponsoredTag}>
            <Image source={Images.outlineTick} style={styles.sponsoredIcon} />
            <Text style={styles.sponsoredText}>Sponsored</Text>
          </View>

          <View style={styles.topIcons} themed={false}>
            <TouchableOpacity>
              <Ionicons name="heart" size={25} color="red" />
            </TouchableOpacity>
            <TouchableOpacity>
              <Image source={Images.sharelight} style={styles.icon} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.productionInfo}>
        <Image
          source={
            data?.[0]?.profilePictureFilesOutput?.[0]?.filePath
              ? { uri: data[0].profilePictureFilesOutput[0].filePath }
              : Images.Audition_announcements
          }
          style={[styles.logo, styles.bottomLeft]}
        />
        <Text style={styles.companyTitle}>
          {data[0]?.productionCompanyName} – {data[0]?.projectTitle}
        </Text>
      </View>

      <View style={styles.viewRow}>
        <View style={styles.inlineRow}>
          <Ionicons name="eye-outline" size={18} color={theme.color} />
          <Text style={styles.viewCount}>{data[0]?.teamNeeds?.[0]?.totalViews || 0}</Text>
        </View>
        <Text style={styles.gst}>GST No: {data[0]?.gstNumber || 'N.A'}</Text>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statsText}>JOBS POSTED - {countObject.jobPostCount || 0}</Text>
        <Text style={styles.statsText}>ACTIVE POST - {countObject.activePostCount || 0}</Text>
      </View>

      {data.map((item, index) => (
        <View style={styles.card} key={item.id || index}>
          <View style={styles.details}>
            <Text style={styles.text1}>
              Project : {index + 1}
            </Text>
            <Text style={globals.mb_8}>
              <Text style={styles.label}>Posted by </Text>
              <Text style={styles.fhId}>FH Id: </Text>
              <Text style={styles.link}>{item.logoFiles?.[0]?.filmHookCode || 'N.A'}</Text>
            </Text>
            <View style={styles.row}>
              <Text style={styles.label}>Valid till: </Text>
              <Text style={styles.link}>{item.expiryDate}</Text>
              <Text style={styles.label}> {item.expiryTime}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>No. of Roles Needed:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>{item.totalTeamNeedCount || 0}</Text>
              </View>
            </View>

            {item.nationalShootLocations?.length > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>National Shoot Locations:</Text>
                <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={styles.text}>{item.nationalShootLocations.join(', ')}</Text>
                </View>
              </View>
            )}
            {item.interNationalShootLocations?.length > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>International Shoot Locations:</Text>
                <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={styles.text}>{item.interNationalShootLocations.join(', ')}</Text>
                </View>
              </View>
            )}

            <View style={styles.row}>
              <Text style={styles.label}>Date of Shooting:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>
                  {formatExpiry(item.shootStartDate)} – {formatExpiry(item.shootEndDate)}
                </Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Industry:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>{item.industries?.join(', ')}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Movie Types:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>{item.movieTypes?.join(', ')}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Platforms:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>{item.platforms?.join(', ')}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Opportunity:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>{item.teamNeeds?.[0]?.opportunity}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Description:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>{item.projectDescription}</Text>
              </View>
            </View>
          </View>

          {/* Careers Section */}
          <SectionHeader title="CAREERS" />
          {item.teamNeeds?.map(role => (
            <View style={styles.details} key={role.id}>
              <View style={styles.titleRow}>
                <Text style={styles.titleText}>
                  {role.professionName} - {role.subProfessionName}
                </Text>
                <View style={styles.artistBox}>
                  <Text style={styles.artistText}>{role.count} Artist</Text>
                </View>
              </View>

              {/* Show all fields if Actor */}
              {role.subProfessionName === 'Actor' ? (
                <>
                  <View style={styles.row}>
                    <Text style={styles.label}>Character Name:</Text>
                    <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                      <Text style={styles.text}>{role.characterName}</Text>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.label}>Age:</Text>
                    <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                      <Text style={styles.text}>
                        {role.ageFrom} - {role.ageTo}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.label}>Ethnicity:</Text>
                    <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                      <Text style={styles.text}>{role.ethnicity}</Text>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.label}>Height:</Text>
                    <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                      <Text style={styles.text}>
                        {role.heightMin} - {role.heightMax} cm
                      </Text>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.label}>Body Type:</Text>
                    <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                      <Text style={styles.text}>{role.bodyType}</Text>
                    </View>
                  </View>
                </>
              ) : null}

              {/* Always show these fields */}
              <View style={styles.row}>
                <Text style={styles.label}>Opportunity:</Text>
                <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={styles.text}>{role.opportunity}</Text>
                </View>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Experience:</Text>
                <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={styles.text}>{role.experienceYears} yrs</Text>
                </View>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Description:</Text>
                <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={styles.text}>{role.rolesResponsibilities?.join(', ')}</Text>
                </View>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Pay:</Text>
                <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={styles.text}>
                    ₹{role.salary} ({role.salaryType})
                  </Text>
                </View>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Days of shoot:</Text>
                <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                  <Text style={styles.text}>{role.workDays} days</Text>
                </View>
              </View>
            </View>
          ))}

          {/* Compensation Section */}
          <SectionHeader title="COMPENSATION" />
          <View style={globals.p_12}>
            <View style={styles.row}>
              <Text style={styles.label}>Facilities Provided:</Text>
              <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.text}>
                  {item.teamNeeds?.[0]?.facilitiesProvided?.join(' + ') || 'N.A'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

export default AuditionPostCard;

const styles = StyleSheet.create({
  text1: { fontSize: 18, color: '#007bff', marginBottom: 8 },
  ScrollView: { paddingBottom: 100 },
  card: {
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderRadius: 6,
    marginBottom: 16,
    overflow: 'hidden',
  },
  bannerContainer: {
    height: 250,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  topRow: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sponsoredTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00a2e8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  sponsoredIcon: { width: 15, height: 15, marginRight: 2 },
  sponsoredText: { fontSize: 9, color: "white" },
  topIcons: { flexDirection: 'row', gap: 10 },
  icon: { width: 24, height: 24, resizeMode: 'contain' },

  productionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: PADDING,
  },
  logo: { width: 80, height: 80, borderRadius: 10 },
  bottomLeft: { position: 'absolute', bottom: 8 },
  companyTitle: { fontSize: 15, fontWeight: 'bold', marginLeft: 90 },

  viewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PADDING,
    paddingVertical: 4,
    justifyContent: 'space-between',
  },
  inlineRow: { flexDirection: 'row', alignItems: 'center' },
  viewCount: { marginLeft: 4, fontSize: 13, },
  gst: { fontSize: 14, fontWeight: '400' },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderColor: BORDER_COLOR,
    paddingVertical: 6,
  },
  statsText: { fontSize: 15, fontWeight: 'bold', },

  details: { padding: PADDING },
  text: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  sectionHeader: {
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderColor: BORDER_COLOR,
    paddingVertical: 6,
    paddingLeft: PADDING,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleText: { fontSize: 16, fontWeight: 'bold' },
  artistBox: {
    borderWidth: 1,
    borderColor: '#008AC6',
    backgroundColor: '#00A2E8',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  artistText: { fontWeight: '600', fontSize: 12, textAlign: 'center', color: "white" },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  label: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    width: '30%',
  },

  innerShadowBox: {
    width: '70%',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 8,
    shadow: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    alignItems: 'flex-start',
  },

  link: { fontSize: responsiveFontSize(1.8), color: '#007bff' },
  fhId: { fontSize: responsiveFontSize(1.8), color: 'green' },
});
