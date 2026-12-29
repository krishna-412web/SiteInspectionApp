import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { formatInspectionTime } from '../../handler/Inspection';
import { theme } from '../../theme/theme';
import type { Inspection } from '../../types/Inspection';
import styles from './style';

const InspectionRow = ({
  inspection,
  onPress,
}: {
  inspection: Inspection;
  onPress: () => void;
}) => {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const photo = inspection.photos[0];
  const photoCount = inspection.photos.length;
  const draft = inspection.status === 'draft';
  const uploadLabel = draft
    ? null
    : inspection.uploadStatus === 'uploaded'
    ? 'Uploaded'
    : 'Waiting to upload';
  const safety =
    inspection.safe === null
      ? 'Not answered yet'
      : inspection.safe
      ? 'Safe'
      : 'Not safe';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${inspection.site || 'No site yet'}, ${safety}, ${
        draft ? 'In progress' : 'Submitted'
      }${uploadLabel ? `, ${uploadLabel}` : ''}`}
      onPress={onPress}
      style={styles.row}
    >
      {photo && photo !== failedPhoto ? (
        <Image
          source={{ uri: `file://${photo}` }}
          style={styles.photo}
          onError={() => setFailedPhoto(photo)}
          accessibilityLabel="First inspection photo"
        />
      ) : (
        <View style={[styles.photo, styles.placeholder]}>
          <Ionicons
            name="image-outline"
            size={theme.size.brandIcon}
            color={theme.colors.mutedText}
            accessible={false}
          />
        </View>
      )}
      <View style={styles.details}>
        <Text style={styles.site}>{inspection.site || 'No site yet'}</Text>
        <Text style={styles.caption}>
          {safety} · {formatInspectionTime(inspection.updatedAt)}
        </Text>
        <View style={styles.badges}>
          <Text style={[styles.pill, draft ? styles.draft : styles.submitted]}>
            {draft ? 'In progress' : 'Submitted'}
          </Text>
          {uploadLabel && (
            <Text
              style={[
                styles.pill,
                inspection.uploadStatus === 'uploaded'
                  ? styles.submitted
                  : styles.draft,
              ]}
            >
              {uploadLabel}
            </Text>
          )}
        </View>
       { photoCount > 0 && (<Text style={styles.caption}>{photoCount} photo(s)</Text>)}
      </View>
    </Pressable>
  );
};

export default InspectionRow;
