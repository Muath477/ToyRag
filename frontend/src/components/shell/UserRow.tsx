import { useQuery } from "@tanstack/react-query";
import IconButton from "./IconButton";
import { getAccount, logOut } from "../../api/account";

export default function UserRow() {
  const { data: user } = useQuery({ queryKey: ["account"], queryFn: getAccount, retry: false });
  if (!user) return null;
  return (
    <div className="user-row">
      <span className="user-badge" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>
      <span className="user-text">
        <strong dir="auto">{user.name}</strong>
        <span dir="ltr">{user.email}</span>
      </span>
      <IconButton icon="logout" label="سجّل خروج" onClick={logOut} />
    </div>
  );
}
