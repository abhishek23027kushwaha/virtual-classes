import axios from "axios";
import { serverUrl } from "../App.jsx";
import { useAppDispatch } from "../redux/hooks";
import { setCourseData } from "../redux/courseSlice";
import { useEffect } from "react";
import type { Course } from "../types";

const useGetCourseData = (): void => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const getAllPublishedCourses = async () => {
      try {
        const result = await axios.get<Course[]>(
          `${serverUrl}/api/course/getpublishedcourses`,
          { withCredentials: true }
        );
        console.log(result.data);
        dispatch(setCourseData(result.data));
      } catch (error: unknown) {
        console.log(error);
      }
    };

    getAllPublishedCourses();
  }, [dispatch]);
};

export default useGetCourseData;
