import { useContext, useMemo } from "react";
import { viewDocument } from "@react-native-documents/viewer";
import RNFS from "react-native-fs";
import CardSection from "./CardSection";
import Ionicons from "@react-native-vector-icons/ionicons";
import styles from "./ShootingLocationStyles";
import { Text, TouchableOpacity, View } from "../../../components/themed";
import { ThemeContext } from "../../../theme/ThemeProvider";

const hasValue = (value) => {
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined && value !== "";
};

const openDocument = async (url) => {
  try {
    if (!url) return;

    const fileName = url.split("/").pop();
    const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

    await RNFS.downloadFile({
      fromUrl: url,
      toFile: localPath,
    }).promise;

    // Use viewDocument instead of FileViewer.open
    await viewDocument({
      uri: `file://${localPath}`,
      mimeType: getMimeType(fileName) // Optional but recommended
    });
  } catch (error) {
    console.log("File open error:", error);
  }
};

// Helper function to determine mime type
const getMimeType = (filename) => {
  const extension = filename.split('.').pop().toLowerCase();
  const mimeTypes = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
  };
  return mimeTypes[extension] || 'application/octet-stream';
};

export default function FilmRequirementsSection({ property }) {
  const theme = useContext(ThemeContext);
  const requirements = useMemo(() => {
    if (!property) return [];

    const list = [
      { label: "Drone Usage Allowed", value: property.droneUsage },
      { label: "Firearms & Explosive", value: property.firearms },
      { label: "Stunt & Action Scenes Permission", value: property.actionScenes },
      { label: "Temporary Construction", value: property.temporary },
      { label: "Set Dressing Allowed", value: property.dressing },
      { label: "Local Authorities", value: property.localAuthorities },
      { label: "Government Permission", value: property.governmentPermission },

      {
        label: "Property Damage",
        value: property.propertyDamageDescription,
        documentUrl: property.propertyDamageDocument,
      },
      {
        label: "Crew Accident Liability",
        value: property.crewAccidentLiabilityDescription,
        documentUrl: property.crewAccidentDocument,
      },
    ];

    return list.filter(item => hasValue(item.value));
  }, [property]);

  if (requirements.length === 0) return null;

  return (
    <CardSection title="Film Requirements">
      {requirements.map((item, index) => (
        <View key={item.label} style={[styles.mainContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
          <View style={[styles.requirementRow, { backgroundColor: theme.backgroundColorSecondary }]}>
            <View style={[styles.requirementTextWrap , { backgroundColor: theme.backgroundColorSecondary }]}>
              <Text style={styles.requirementTitle}>{item.label}</Text>
              <Text style={styles.requirementDescription}>{item.value}</Text>
            </View>

            {item.documentUrl && (
              <TouchableOpacity
                onPress={() => openDocument(item.documentUrl)}
                style={styles.requirementDocIcon}
              >
                <Ionicons
                  name="document-text-outline"
                  size={22}
                  color="#e53935"
                />
              </TouchableOpacity>
            )}
          </View>

          {index !== requirements.length - 1 && (
            <View style={styles.requirementDivider} />
          )}
        </View>
      ))}
    </CardSection>
  );
}
