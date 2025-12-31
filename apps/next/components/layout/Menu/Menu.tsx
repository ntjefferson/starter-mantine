"use client";

import { Login } from "@/components/layout/Login/Login";
import { useAuthContext } from "@/context/AuthContext";
import {
  Button,
  Divider,
  Drawer,
  Group,
  Stack,
  Text,
  ThemeIcon,
  UnstyledButton,
  useMantineTheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconHelpHexagon,
  IconListCheck,
  IconLockSquare,
  IconLogout,
  IconQuestionMark,
  IconSettings,
  IconUserCircle,
} from "@tabler/icons-react";
import Link from "next/link";

type MenuProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const Menu = ({ isOpen, onClose }: MenuProps) => {
  const [loginOpened, { toggle: toggleLogin }] = useDisclosure(false);

  /** Context */
  const { user, handleLogout } = useAuthContext();

  const theme = useMantineTheme();
  const mockdata = (username?: string) => [
    {
      icon: IconQuestionMark,
      title: "Questions",
      description: "View questions sent and received.",
      color: "green",
      link: `/user/questions`,
    },
    {
      icon: IconUserCircle,
      title: "Profile",
      description: "View your profile.",
      color: "green",
      link: `/${username}`,
    },
    {
      icon: IconSettings,
      title: "Settings",
      description: "Edit account settings and preferences.",
      color: "green",
      link: "/user/settings",
    },
    {
      icon: IconLogout,
      title: "Logout",
      description: "Log out of your account.",
      color: "red",
      onClick: async () => await handleLogout(),
    },
  ];

  const defaultLinks = [
    {
      icon: IconHelpHexagon,
      title: "Help Center",
      description: "Learn how Quesh.me works.",
      color: "green",
      link: "/how-it-works",
    },
    {
      icon: IconListCheck,
      title: "Terms of Service",
      description: "Review our terms and conditions.",
      color: "green",
      link: "/terms",
    },
    {
      icon: IconLockSquare,
      title: "Privacy Policy",
      description: "Review our privacy policy.",
      color: "green",
      link: "/privacy",
    },
  ];

  const loggedInLinks = mockdata(user?.username).map((item) => {
    const content = (
      <Group wrap="nowrap" align="flex-start" className="items-center">
        <ThemeIcon size={40} variant="default" radius="md">
          <item.icon size={28} color={theme.colors[item.color][6]} />
        </ThemeIcon>
        <div>
          <Text fw={500}>{item.title}</Text>
          <Text size="sm" c="dimmed">
            {item.description}
          </Text>
        </div>
      </Group>
    );

    if (item?.link) {
      return (
        <UnstyledButton key={item.title}>
          <Link href={item?.link} key={item.title} className="no-underline">
            {content}
          </Link>
        </UnstyledButton>
      );
    }

    return (
      <UnstyledButton key={item.title} onClick={item.onClick}>
        {content}
      </UnstyledButton>
    );
  });

  const defaultItems = defaultLinks.map((item) => {
    const content = (
      <UnstyledButton key={item.title}>
        <Group wrap="nowrap" align="flex-start" className="items-center">
          <ThemeIcon size={40} variant="default" radius="md">
            <item.icon size={28} color={theme.colors[item.color][6]} />
          </ThemeIcon>
          <div>
            <Text fw={500}>{item.title}</Text>
            <Text size="sm" c="dimmed">
              {item.description}
            </Text>
          </div>
        </Group>
      </UnstyledButton>
    );

    if (item?.link) {
      return (
        <Link href={item?.link} key={item.title} className="no-underline">
          {content}
        </Link>
      );
    }

    return content;
  });

  return (
    <>
      {loginOpened && <Login isOpen={loginOpened} onClose={toggleLogin} />}
      <Drawer
        opened={isOpen}
        onClose={onClose}
        padding="md"
        title="Quesh.me"
        position="right"
        zIndex={1000000}
      >
        <Stack>
          {user ? (
            loggedInLinks
          ) : (
            <Group justify="center" grow pb="xl" px="md">
              <Button variant="default" onClick={toggleLogin}>
                Log in
              </Button>
              <Button onClick={toggleLogin}>Sign Up</Button>
            </Group>
          )}
          <Divider my="sm" />
          {defaultItems}
        </Stack>
      </Drawer>
    </>
  );
};
