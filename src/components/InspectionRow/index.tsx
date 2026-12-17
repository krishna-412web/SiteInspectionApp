import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { formatInspectionTime } from '../../handler/Inspection';
import { theme } from '../../theme/theme';
import type { Inspection } from '../../types/Inspection';
import styles from './style';

function InspectionRow({
  inspection,
  onPress,
}: {
  inspection: Inspection;
  onPress: () => void;
}) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const photo = inspection.photos[0];
  const draft = inspection.status === 'draft';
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
      }`}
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
      </View>
      <Text style={[styles.pill, draft ? styles.draft : styles.submitted]}>
        {draft ? 'In progress' : 'Submitted'}
      </Text>
    </Pressable>
  );
}

export default InspectionRow;
