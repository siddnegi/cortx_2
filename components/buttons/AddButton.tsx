//add button for adding items, same UI as SendButton but with plus icon
import { TouchableOpacity, StyleSheet, View, Modal, Text, Pressable } from 'react-native';
import { useState, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing, Typography } from '@/constants/theme';

type AttachmentOption = 'image' | 'camera' | 'files';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}

interface AttachmentMenuProps {
  visible: boolean;
  onClose: () => void;
  menuItems: MenuItem[];
  onSelect: (value: string) => void;
  buttonLayout: { x: number; y: number; width: number; height: number };
}

// Reusable menu component for selection options
function AttachmentMenu({ visible, onClose, menuItems, onSelect, buttonLayout }: AttachmentMenuProps) {
  const handleSelect = (value: string) => {
    onClose();
    onSelect(value);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable 
        style={styles.overlay}
        onPress={onClose}
      >
        <View 
          style={[
            styles.menuContainer,
            {
              position: 'absolute',
              left: buttonLayout.x,
              top: buttonLayout.y - (menuItems.length * 60),
            }
          ]}
        >
          {menuItems.map((item, index) => (
            <View key={item.value}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleSelect(item.value)}
              >
                <Ionicons name={item.icon} size={24} color={Colors.text.primary} />
                <Text style={styles.menuText}>{item.label}</Text>
              </TouchableOpacity>
              {index < menuItems.length - 1 && <View style={styles.separator} />}
            </View>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

interface AddButtonProps {
  onPress: (option: AttachmentOption) => void;
  disabled?: boolean;
}

export function AddButton({ onPress, disabled = false }: AddButtonProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [buttonLayout, setButtonLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const buttonRef = useRef<View>(null);

  // Default menu items for attachment options
  const menuItems: MenuItem[] = [
    { icon: 'image-outline', label: 'Image', value: 'image' },
    { icon: 'camera-outline', label: 'Camera', value: 'camera' },
    { icon: 'document-outline', label: 'Files', value: 'files' },
  ];

  const handleButtonPress = () => {
    buttonRef.current?.measure((x, y, width, height, pageX, pageY) => {
      setButtonLayout({ x: pageX, y: pageY, width, height });
      setShowMenu(true);
    });
  };

  const handleOptionPress = (value: string) => {
    onPress(value as AttachmentOption);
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

      <AttachmentMenu
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        menuItems={menuItems}
        onSelect={handleOptionPress}
        buttonLayout={buttonLayout}
      />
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
