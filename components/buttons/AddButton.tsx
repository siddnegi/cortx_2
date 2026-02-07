//add button for adding items, same UI as SendButton but with plus icon
import { TouchableOpacity, StyleSheet, View, Modal, Text, Pressable } from 'react-native';
import { useState, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing, Typography } from '@/constants/theme';

type AttachmentOption = 'image' | 'camera' | 'files';

interface AddButtonProps {
  onPress: (option: AttachmentOption) => void;
  disabled?: boolean;
}

export function AddButton({ onPress, disabled = false }: AddButtonProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [buttonLayout, setButtonLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const buttonRef = useRef<View>(null);

  const handleButtonPress = () => {
    buttonRef.current?.measure((x, y, width, height, pageX, pageY) => {
      setButtonLayout({ x: pageX, y: pageY, width, height });
      setShowMenu(true);
    });
  };

  const handleOptionPress = (option: AttachmentOption) => {
    setShowMenu(false);
    onPress(option);
  };

  return (
    <>
      <View ref={buttonRef} collapsable={false}>
        <TouchableOpacity
          style={[styles.button, disabled && styles.disabled]}
          onPress={handleButtonPress}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Ionicons 
            name="add" 
            size={28} 
            color={disabled ? Colors.text.disabled : Colors.text.inverse} 
          />
        </TouchableOpacity>
      </View>

      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <Pressable 
          style={styles.overlay}
          onPress={() => setShowMenu(false)}
        >
          <View 
            style={[
              styles.menuContainer,
              {
                position: 'absolute',
                left: buttonLayout.x,
                top: buttonLayout.y - 160,
              }
            ]}
          >
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handleOptionPress('image')}
            >
              <Ionicons name="image-outline" size={24} color={Colors.text.primary} />
              <Text style={styles.menuText}>Image</Text>
            </TouchableOpacity>

            <View style={styles.separator} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handleOptionPress('camera')}
            >
              <Ionicons name="camera-outline" size={24} color={Colors.text.primary} />
              <Text style={styles.menuText}>Camera</Text>
            </TouchableOpacity>

            <View style={styles.separator} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handleOptionPress('files')}
            >
              <Ionicons name="document-outline" size={24} color={Colors.text.primary} />
              <Text style={styles.menuText}>Files</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: {
    backgroundColor: Colors.text.disabled,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  menuContainer: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  menuText: {
    ...Typography.body,
    marginLeft: Spacing.md,
    color: Colors.text.primary,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border.primary,
    marginHorizontal: Spacing.md,
  },
});
