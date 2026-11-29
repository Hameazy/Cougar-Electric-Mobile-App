import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { makeId, photosOf } from '../../workDocs/workDocMath';
import type { PhotoKind, WorkDocDraft } from '../../workDocs/workDocTypes';
import { C, Panel } from './ui';

type Props = {
  draft: WorkDocDraft;
  update: (change: (current: WorkDocDraft) => WorkDocDraft) => void;
};

const MAX_PER_KIND = 4;

const SECTIONS: { kind: PhotoKind; title: string; hint: string }[] = [
  { kind: 'before', title: 'Before', hint: 'Show the problem as you found it: one wide shot and one close-up.' },
  { kind: 'after', title: 'After', hint: 'Show the finished repair with the cover plate or panel door back on.' },
];

export default function PhotosStep({ draft, update }: Props) {
  const [message, setMessage] = useState('');

  async function addPhoto(kind: PhotoKind, from: 'camera' | 'library') {
    setMessage('');
    try {
      const permission = from === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setMessage(from === 'camera'
          ? 'Camera access is off. Turn it on in your phone settings, or choose from your library.'
          : 'Photo library access is off. Turn it on in your phone settings.');
        return;
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };
      const result = from === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled || !result.assets[0]) return;
      const uri = result.assets[0].uri;
      update((current) => {
        if (photosOf(current.photos, kind).length >= MAX_PER_KIND) return current;
        return {
          ...current,
          photos: [...current.photos, { id: makeId(), uri, kind, takenAt: new Date().toISOString() }],
        };
      });
    } catch {
      setMessage('That photo could not be added. Please try again.');
    }
  }

  return (
    <View style={{ gap: 16 }}>
      {SECTIONS.map((section) => {
        const photos = photosOf(draft.photos, section.kind);
        const full = photos.length >= MAX_PER_KIND;
        return (
          <Panel
            key={section.kind}
            title={`${section.title} photos`}
            hint={section.hint}
            right={<Text style={styles.count}>{photos.length}/{MAX_PER_KIND}</Text>}
          >
            <View style={styles.grid}>
              {photos.map((photo, index) => (
                <View key={photo.id} style={styles.tile}>
                  <Image
                    source={{ uri: photo.uri }}
                    accessibilityLabel={`${section.title} photo ${index + 1}`}
                    style={styles.image}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${section.title.toLowerCase()} photo ${index + 1}`}
                    onPress={() => update((current) => ({
                      ...current,
                      photos: current.photos.filter((other) => other.id !== photo.id),
                    }))}
                    style={styles.removeBadge}
                  >
                    <Text style={styles.removeText}>×</Text>
                  </Pressable>
                </View>
              ))}
              {!full && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Take a ${section.title.toLowerCase()} photo`}
                  onPress={() => addPhoto(section.kind, Platform.OS === 'web' ? 'library' : 'camera')}
                  style={({ pressed }) => [styles.tile, styles.addTile, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.addIcon}>◉</Text>
                  <Text style={styles.addText}>{Platform.OS === 'web' ? 'Upload' : 'Take photo'}</Text>
                </Pressable>
              )}
              {!full && Platform.OS !== 'web' && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Choose a ${section.title.toLowerCase()} photo from library`}
                  onPress={() => addPhoto(section.kind, 'library')}
                  style={({ pressed }) => [styles.tile, styles.addTile, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.addIcon}>▦</Text>
                  <Text style={styles.addText}>Library</Text>
                </Pressable>
              )}
            </View>
          </Panel>
        );
      })}
      {!!message && <Text accessibilityRole="alert" style={styles.message}>{message}</Text>}
      <Text style={styles.note}>Photos stay on this phone for now. Uploading them to the job record comes with Firebase Storage in CSC 191.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  count: { color: C.muted, fontSize: 13, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: 96,
    height: 96,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#142139',
  },
  image: { width: '100%', height: '100%' },
  removeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#07101FCC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { color: C.white, fontSize: 18, fontWeight: '800', lineHeight: 20 },
  addTile: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#886B0B',
  },
  addIcon: { color: C.yellow, fontSize: 24 },
  addText: { color: C.text, fontSize: 12, fontWeight: '700' },
  message: { color: C.red, fontSize: 14 },
  note: { color: C.faint, fontSize: 12, lineHeight: 18 },
});
