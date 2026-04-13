package com.blog.service;

import com.blog.common.PageVO;
import com.blog.dto.PostDTO;
import com.blog.vo.PostVO;

public interface PostService {

    /**
     * 公开：分页查询已发布文章
     */
    PageVO<PostVO> listPublished(int page, int size);

    /**
     * 公开：根据 slug 查询已发布文章
     */
    PostVO getBySlug(String slug);

    /**
     * 公开：根据标签 slug 查询文章
     */
    PageVO<PostVO> listByTagSlug(String tagSlug, int page, int size);

    /**
     * 管理：分页查询所有文章（可按状态筛选）
     */
    PageVO<PostVO> listAll(int page, int size, String status);

    /**
     * 管理：根据 ID 查询文章
     */
    PostVO getById(Long id);

    /**
     * 管理：创建文章
     */
    Long create(PostDTO dto, Long authorId);

    /**
     * 管理：更新文章
     */
    void update(Long id, PostDTO dto);

    /**
     * 管理：删除文章
     */
    void delete(Long id);
}
