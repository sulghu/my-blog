package com.blog.service;

import com.blog.dto.TagDTO;
import com.blog.vo.TagVO;

import java.util.List;

public interface TagService {

    /**
     * 公开：查询所有标签
     */
    List<TagVO> listAll();

    /**
     * 管理：分页查询所有标签
     */
    List<TagVO> list();

    /**
     * 管理：根据 ID 查询标签
     */
    TagVO getById(Long id);

    /**
     * 管理：创建标签
     */
    Long create(TagDTO dto);

    /**
     * 管理：更新标签
     */
    void update(Long id, TagDTO dto);

    /**
     * 管理：删除标签
     */
    void delete(Long id);
}
