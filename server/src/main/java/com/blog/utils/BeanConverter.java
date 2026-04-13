package com.blog.utils;

import com.blog.entity.Post;
import com.blog.entity.PostTag;
import com.blog.entity.Tag;
import com.blog.entity.User;
import com.blog.mapper.PostTagMapper;
import com.blog.mapper.TagMapper;
import com.blog.mapper.UserMapper;
import com.blog.vo.PostVO;
import com.blog.vo.TagVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Entity → VO 转换工具
 * <p>
 * 将数据库实体转换为前端展示用的 VO 对象，同时补充关联查询：
 * <ul>
 *   <li>{@link #toPostVO(Post)}：查询作者名 + 关联标签列表</li>
 *   <li>{@link #toTagVO(Tag)}：查询文章数</li>
 * </ul>
 * <b>注意</b>：这些方法存在 N+1 查询问题（每条记录查一次关联）。
 * 分页场景已在 PostServiceImpl.toPageVO() 中通过批量查询优化，此处仅用于单条查询。
 * </p>
 */
@Component
@RequiredArgsConstructor
public class BeanConverter {

    private final TagMapper tagMapper;
    private final UserMapper userMapper;
    private final PostTagMapper postTagMapper;

    /**
     * Post Entity → PostVO
     * <p>补充查询作者昵称和关联标签列表</p>
     *
     * @param post 文章实体
     * @return 包含作者名和标签列表的文章 VO
     */
    public PostVO toPostVO(Post post) {
        PostVO vo = new PostVO();
        vo.setId(post.getId());
        vo.setTitle(post.getTitle());
        vo.setSlug(post.getSlug());
        vo.setSummary(post.getSummary());
        vo.setCoverImage(post.getCoverImage());
        vo.setContent(post.getContent());
        vo.setStatus(post.getStatus());
        vo.setViewCount(post.getViewCount());
        vo.setAuthorId(post.getAuthorId());
        vo.setCreatedAt(post.getCreatedAt());
        vo.setUpdatedAt(post.getUpdatedAt());

        // 查询作者名
        if (post.getAuthorId() != null) {
            User author = userMapper.selectById(post.getAuthorId());
            if (author != null) {
                vo.setAuthorName(author.getNickname());
            }
        }

        // 查询关联标签
        List<PostTag> postTags = postTagMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PostTag>()
                        .eq(PostTag::getPostId, post.getId())
        );
        if (!postTags.isEmpty()) {
            List<Long> tagIds = postTags.stream().map(PostTag::getTagId).collect(Collectors.toList());
            List<Tag> tags = tagMapper.selectBatchIds(tagIds);
            vo.setTags(tags.stream().map(this::toTagVO).collect(Collectors.toList()));
        }

        return vo;
    }

    /**
     * Tag Entity → TagVO
     * <p>补充查询该标签下的文章数</p>
     *
     * @param tag 标签实体
     * @return 包含文章数的标签 VO
     */
    public TagVO toTagVO(Tag tag) {
        TagVO vo = new TagVO();
        vo.setId(tag.getId());
        vo.setName(tag.getName());
        vo.setSlug(tag.getSlug());
        vo.setDescription(tag.getDescription());
        vo.setCreatedAt(tag.getCreatedAt());
        // 查询文章数
        vo.setPostCount(tagMapper.countPostsByTagId(tag.getId()));
        return vo;
    }
}
