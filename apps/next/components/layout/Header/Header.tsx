"use client";

import {
  Box,
  Burger,
  Button,
  Group,
  Text,
  Container,
  Stack,
  Badge,
  Loader,
  Avatar,
  Menu,
  ActionIcon,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import classes from "./Header.module.css";
import Link from "next/link";
import { Login } from "@/components/layout/Login/Login";
import { useAuthContext } from "@/context/AuthContext";
import { IconMenu2, IconBell } from "@tabler/icons-react";
import { Menu as UserMenu } from "@/components/layout/Menu/Menu";
import { useRouter } from "next/navigation";

export const Header = () => {
  /** State */
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] =
    useDisclosure(false);
  const [loginOpened, { toggle: toggleLogin }] = useDisclosure(false);
  const router = useRouter();

  /** Context */
  const { user, isAuthLoading } = useAuthContext();

  return (
    <Box pb={20}>
      <header className={classes.header}>
        <Container size="xl" w="100%" className="px-2 bg-(--mantine-color-dark-9) mt-2 rounded-md">
          <Group justify="space-between" h="100%">
            <Group className="gap-x-4">
              <Link href="/" className="no-underline">
                    <Text className="font-bold">Quesh.me</Text>
              </Link>
            </Group>
            <Group className="gap-x-2">
              {isAuthLoading ? (
                <Loader type="dots" />
              ) : user ? (
                <Group className="gap-x-2">
                  <Button
                    variant="default"
                    radius="lg"
                    size="md"
                    onClick={() => router.push("/user/questions")}
                  >
                    Questions
                  </Button>
                  <Menu width={200} position="bottom-end" withArrow shadow="md">
                    <Menu.Target>
                      <ActionIcon radius="xl" variant="default" size="xl">
                        <IconBell style={{ cursor: "pointer" }} size={20} />
                      </ActionIcon>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item disabled>No new notifications</Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                  <Button
                    variant="default"
                    className="px-2"
                    size="lg"
                    radius="lg"
                    onClick={toggleDrawer}
                  >
                    <Group className="gap-x-1">
                      <Avatar
                        size="sm"
                        variant="filled"
                        color="green"
                        src={user?.profilePicture}
                        alt="User Avatar"
                        name={user?.username[0]}
                      />
                      <IconMenu2 size={20} />
                    </Group>
                  </Button>
                </Group>
              ) : (
                <Group className="gap-x-2">
                  <Button
                    variant="default"
                    visibleFrom="sm"
                    onClick={toggleLogin}
                  >
                    Log In
                  </Button>
                  <Button variant="darkPrimary" onClick={toggleLogin}>
                    Sign Up
                  </Button>
                  <Burger
                    opened={drawerOpened}
                    onClick={toggleDrawer}
                    size="sm"
                  />
                </Group>
              )}
            </Group>
          </Group>
        </Container>
      </header>
      {loginOpened && <Login isOpen={loginOpened} onClose={toggleLogin} />}
      <UserMenu isOpen={drawerOpened} onClose={closeDrawer} />
    </Box>
  );
};
