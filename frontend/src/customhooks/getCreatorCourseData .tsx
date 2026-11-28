import { useEffect } from "react";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { setCreatorCourseData } from "../redux/courseSlice";
import { toast } from "react-toastify";
import { serverUrl } from "../App";
import type { ApiErrorResponse, Course } from "../types";

const useGetCreatorCourseData = (): void => {
  const dispatch = useAppDispatch();
  const { userData } = useAppSelector((state) => state.user);

  useEffect(() => {
    const getCreatorData = async () => {
      try {
        const result = await axios.get<Course[]>(
          serverUrl + "/api/course/getcreatorcourses",
          { withCredentials: true }
        );

        dispatch(setCreatorCourseData(result.data));
        console.log(result.data);
      } catch (error: unknown) {
        console.log(error);
        // Only toast if it's not a token issue (which might happen on login transition)
        // or if the user actually expects to be logged in and see their courses.
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          if (
            error.response?.status !== 400 &&
            error.response?.status !== 401
          ) {
            toast.error(
              error.response?.data?.message || "Something went wrong"
            );
          }
        } else {
          toast.error("Something went wrong");
        }
      }
    };

    if (userData && userData.role === "educator") {
      getCreatorData();
    }
  }, [userData, dispatch]);
};

export default useGetCreatorCourseData;
