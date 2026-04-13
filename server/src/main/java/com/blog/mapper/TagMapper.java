package com.blog.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.blog.entity.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

/**
 * 标签 Mapper 接口
 * <p>继承 MyBatis-Plus BaseMapper + 自定义文章数统计方法</p>
 */
@Mapper
public interface TagMapper extends BaseMapper<Tag> {

    /**
     * 查询某标签下的文章数
     * <p>通过 post_tag 中间表统计，用于标签列表中显示文章数量</p>
     *
     * @param tagId 标签 ID
     * @return 关联的文章数量
     */
    @Select("SELECT COUNT(*) FROM post_tag WHERE tag_id = #{tagId}")
    long countPostsByTagId(@Param("tagId") Long tagId);
}
