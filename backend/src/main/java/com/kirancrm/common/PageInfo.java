package com.kirancrm.common;

public record PageInfo(
        int page,
        int perPage,
        long count,
        boolean moreRecords,
        String nextPageToken,
        String previousPageToken
) {
    public static PageInfo of(int page, int perPage, long count, boolean moreRecords) {
        return new PageInfo(page, perPage, count, moreRecords, null, null);
    }
}
