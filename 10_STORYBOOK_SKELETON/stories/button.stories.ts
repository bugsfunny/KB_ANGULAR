import type { Meta, StoryObj } from '@storybook/angular';
import { ButtonComponent } from './button.component';

const meta: Meta<ButtonComponent> = {
  title: 'Components/Button',
  component: ButtonComponent,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline'],
      description: 'Style du bouton',
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
      description: 'Taille du bouton',
    },
    disabled: {
      control: 'boolean',
      description: 'Désactiver le bouton',
    },
  },
  parameters: {
    // Chromatic: capturer tous les états
    chromatic: { viewports: [375, 1280] },
  },
};

export default meta;
type Story = StoryObj<ButtonComponent>;

// État par défaut
export const Primary: Story = {
  args: {
    label: 'Primary Button',
    variant: 'primary',
    size: 'medium',
    disabled: false,
  },
};

// Variantes
export const Secondary: Story = {
  args: {
    label: 'Secondary Button',
    variant: 'secondary',
    size: 'medium',
  },
};

export const Outline: Story = {
  args: {
    label: 'Outline Button',
    variant: 'outline',
    size: 'medium',
  },
};

// Tailles
export const Small: Story = {
  args: {
    label: 'Small',
    variant: 'primary',
    size: 'small',
  },
};

export const Large: Story = {
  args: {
    label: 'Large Button',
    variant: 'primary',
    size: 'large',
  },
};

// États
export const Disabled: Story = {
  args: {
    label: 'Disabled',
    variant: 'primary',
    disabled: true,
  },
};

// Groupe de boutons (composition)
export const ButtonGroup: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; gap: 12px;">
        <app-button label="Save" variant="primary" size="medium"></app-button>
        <app-button label="Cancel" variant="outline" size="medium"></app-button>
      </div>
    `,
  }),
};

// Test accessibilité focus
export const FocusState: Story = {
  args: {
    label: 'Focus Me',
    variant: 'primary',
  },
  parameters: {
    docs: {
      description: {
        story: 'Tester le focus visible (Tab navigation)',
      },
    },
  },
};
