import { useEffect } from "react";
import { serverUrl } from "../App.jsx";
import axios from "axios";
import { useAppDispatch } from "../redux/hooks";
import { setUserData } from "../redux/userSlice";
import type { User } from "../types";

const useGetCurrentUser = (): void => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const result = await axios.get<User>(
          serverUrl + "/api/user/currentuser",
          { withCredentials: true }
        );

        dispatch(setUserData(result.data));
      } catch (error: unknown) {
        console.log(error);
        dispatch(setUserData(null));
      }
    };

    fetchUser();
  }, [dispatch]);
};

export default useGetCurrentUser;
