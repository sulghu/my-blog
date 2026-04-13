package com.blog.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.blog.entity.PostTag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 文章-标签关联 Mapper 接口
 * <p>继承 MyBatis-Plus BaseMapper + 自定义批量查询方法</p>
 * <p>自定义 SQL 见 {@code resources/mapper/PostTagMapper.xml}</p>
 */
@Mapper
public interface PostTagMapper extends BaseMapper<PostTag> {

    /**
     * 根据文章 ID 列表批量查询关联关系
     * <p>用于分页列表优化，避免逐条查询导致的 N+1 问题</p>
     *
     * @param postIds 文章 ID 列表
     * @return 文章-标签关联列表
     */
    List<PostTag> selectByPostIds(@Param("postIds") List<Long> postIds);
}
