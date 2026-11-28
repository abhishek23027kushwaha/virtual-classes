import { serverUrl } from "@/App";
import { useAppDispatch } from "@/redux/hooks";
import { setAllReview } from "@/redux/reviewSlice";
import type { Review } from "@/types";
import axios from "axios";
import { useEffect } from "react";

const useGetAllReview = (): void => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const fetchAllReview = async () => {
      try {
        const res = await axios.get<Review[]>(
          `${serverUrl}/api/review/allReview`
        );
        dispatch(setAllReview(res.data));
      } catch (error: unknown) {
        console.log(error);
      }
    };

    fetchAllReview();
  }, [dispatch]);
};

export default useGetAllReview;
