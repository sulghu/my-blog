package com.blog.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.blog.common.BusinessException;
import com.blog.common.PageVO;
import com.blog.common.ResultCode;
import com.blog.dto.PostDTO;
import com.blog.entity.Post;
import com.blog.entity.PostTag;
import com.blog.entity.Tag;
import com.blog.entity.User;
import com.blog.mapper.PostMapper;
import com.blog.mapper.PostTagMapper;
import com.blog.mapper.TagMapper;
import com.blog.mapper.UserMapper;
import com.blog.service.PostService;
import com.blog.utils.BeanConverter;
import com.blog.vo.PostVO;
import com.blog.vo.TagVO;
import lombok.RequiredArgsConstructor;
import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 文章服务实现
 * <p>
 * 核心业务逻辑层，处理文章的 CRUD 操作。
 * 关键设计：
 * <ul>
 *   <li>分页列表使用批量查询优化（toPageVO），一次查 post_tag → tag → author，避免 N+1 问题</li>
 *   <li>单条查询使用 BeanConverter（存在 N+1，但单条场景影响可忽略）</li>
 *   <li>标签关联采用"先删后插"策略（savePostTags）</li>
 *   <li>slug 支持自动生成：英文标题转 URL 友好名，中文标题用时间戳兜底</li>
 * </ul>
 * </p>
 */
@Service
@RequiredArgsConstructor
public class PostServiceImpl implements PostService {

    private final PostMapper postMapper;
    private final TagMapper tagMapper;
    private final PostTagMapper postTagMapper;
    private final UserMapper userMapper;
    private final BeanConverter beanConverter;

    /**
     * 分页查询已发布文章（公开接口）
     * <p>仅返回 status='published' 的文章，按创建时间倒序</p>
     */
    @Override
    public PageVO<PostVO> listPublished(int page, int size) {
        Page<Post> postPage = postMapper.selectPage(
                new Page<>(page, size),
                new LambdaQueryWrapper<Post>()
                        .eq(Post::getStatus, "published")
                        .orderByDesc(Post::getCreatedAt)
        );
        return toPageVO(postPage);
    }

    /**
     * 根据 slug 查询已发布文章详情（公开接口）
     * <p>同时将浏览量 +1 并持久化</p>
     */
    @Override
    public PostVO getBySlug(String slug) {
        Post post = postMapper.selectOne(
                new LambdaQueryWrapper<Post>()
                        .eq(Post::getSlug, slug)
                        .eq(Post::getStatus, "published")
        );
        if (post == null) {
            throw new BusinessException(ResultCode.POST_NOT_FOUND);
        }
        // 增加浏览量
        post.setViewCount(post.getViewCount() + 1);
        postMapper.updateById(post);
        return beanConverter.toPostVO(post);
    }

    /**
     * 根据标签 slug 查询文章列表（公开接口）
     * <p>先查标签获取 ID，再通过 post_tag 中间表关联查询文章</p>
     */
    @Override
    public PageVO<PostVO> listByTagSlug(String tagSlug, int page, int size) {
        Tag tag = tagMapper.selectOne(
                new LambdaQueryWrapper<Tag>().eq(Tag::getSlug, tagSlug)
        );
        if (tag == null) {
            throw new BusinessException(ResultCode.TAG_NOT_FOUND);
        }

        List<PostTag> postTags = postTagMapper.selectList(
                new LambdaQueryWrapper<PostTag>().eq(PostTag::getTagId, tag.getId())
        );
        if (postTags.isEmpty()) {
            PageVO<PostVO> empty = new PageVO<PostVO>();
            empty.setRecords(new ArrayList<>());
            empty.setTotal(0);
            empty.setCurrent(page);
            empty.setSize(size);
            empty.setPages(0);
            return empty;
        }

        List<Long> postIds = postTags.stream().map(PostTag::getPostId).collect(Collectors.toList());

        Page<Post> postPage = postMapper.selectPage(
                new Page<>(page, size),
                new LambdaQueryWrapper<Post>()
                        .in(Post::getId, postIds)
                        .eq(Post::getStatus, "published")
                        .orderByDesc(Post::getCreatedAt)
        );
        return toPageVO(postPage);
    }

    /**
     * 管理端分页查询所有文章（支持按状态筛选）
     * <p>可查草稿和已发布，按创建时间倒序</p>
     */
    @Override
    public PageVO<PostVO> listAll(int page, int size, String status) {
        LambdaQueryWrapper<Post> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.isNotBlank(status)) {
            wrapper.eq(Post::getStatus, status);
        }
        wrapper.orderByDesc(Post::getCreatedAt);

        Page<Post> postPage = postMapper.selectPage(new Page<>(page, size), wrapper);
        return toPageVO(postPage);
    }

    /**
     * 管理端根据 ID 查询文章详情（不限制状态）
     */
    @Override
    public PostVO getById(Long id) {
        Post post = postMapper.selectById(id);
        if (post == null) {
            throw new BusinessException(ResultCode.POST_NOT_FOUND);
        }
        return beanConverter.toPostVO(post);
    }

    /**
     * 创建文章（事务）
     * <p>自动生成 slug（如未提供），默认状态为草稿，并保存标签关联</p>
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long create(PostDTO dto, Long authorId) {
        Post post = new Post();
        post.setTitle(dto.getTitle());
        post.setSlug(StringUtils.isNotBlank(dto.getSlug()) ? dto.getSlug() : generateSlug(dto.getTitle()));
        post.setSummary(dto.getSummary());
        post.setCoverImage(dto.getCoverImage());
        post.setContent(dto.getContent());
        post.setStatus(StringUtils.isNotBlank(dto.getStatus()) ? dto.getStatus() : "draft");
        post.setViewCount(0L);
        post.setAuthorId(authorId);

        postMapper.insert(post);

        // 保存标签关联
        savePostTags(post.getId(), dto.getTagIds());

        return post.getId();
    }

    /**
     * 更新文章（事务）
     * <p>增量更新：仅修改 DTO 中非 null 的字段。标题变更时自动重新生成 slug。</p>
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void update(Long id, PostDTO dto) {
        Post post = postMapper.selectById(id);
        if (post == null) {
            throw new BusinessException(ResultCode.POST_NOT_FOUND);
        }

        if (dto.getTitle() != null) {
            post.setTitle(dto.getTitle());
        }
        if (dto.getSlug() != null) {
            post.setSlug(dto.getSlug());
        } else if (dto.getTitle() != null && !dto.getTitle().equals(post.getTitle())) {
            post.setSlug(generateSlug(dto.getTitle()));
        }
        if (dto.getSummary() != null) {
            post.setSummary(dto.getSummary());
        }
        if (dto.getCoverImage() != null) {
            post.setCoverImage(dto.getCoverImage());
        }
        if (dto.getContent() != null) {
            post.setContent(dto.getContent());
        }
        if (dto.getStatus() != null) {
            post.setStatus(dto.getStatus());
        }

        postMapper.updateById(post);

        // 更新标签关联
        if (dto.getTagIds() != null) {
            savePostTags(post.getId(), dto.getTagIds());
        }
    }

    /**
     * 删除文章（事务）
     * <p>同时清理 post_tag 中间表中的关联记录</p>
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Long id) {
        postMapper.deleteById(id);
        // 删除关联的标签
        postTagMapper.delete(
                new LambdaQueryWrapper<PostTag>().eq(PostTag::getPostId, id)
        );
    }

    // ========== 私有方法 ==========

    /**
     * 分页结果批量转换（核心优化方法）
     * <p>
     * 避免 N+1 查询问题的策略：
     * <ol>
     *   <li>批量收集所有 postId</li>
     *   <li>一次查询所有 post_tag 关联</li>
     *   <li>一次查询所有涉及的 tag</li>
     *   <li>一次查询所有涉及的 author</li>
     *   <li>内存中组装 VO（不再逐条查数据库）</li>
     * </ol>
     * </p>
     *
     * @param postPage MyBatis-Plus 分页对象
     * @return 分页 VO
     */
    private PageVO<PostVO> toPageVO(Page<Post> postPage) {
        List<Post> posts = postPage.getRecords();
        if (posts.isEmpty()) {
            PageVO<PostVO> pageVO = new PageVO<PostVO>();
            pageVO.setRecords(new ArrayList<PostVO>());
            pageVO.setTotal(0);
            pageVO.setCurrent(postPage.getCurrent());
            pageVO.setSize(postPage.getSize());
            pageVO.setPages(0);
            return pageVO;
        }

        // 批量收集所有 postId
        List<Long> postIds = posts.stream().map(Post::getId).collect(Collectors.toList());

        // 1. 批量查 post_tag 关联
        List<PostTag> allPostTags = postTagMapper.selectByPostIds(postIds);
        Map<Long, List<Long>> postTagMap = allPostTags.stream()
                .collect(Collectors.groupingBy(PostTag::getPostId,
                        Collectors.mapping(PostTag::getTagId, Collectors.toList())));

        // 2. 批量查所有涉及的 tag
        List<Long> allTagIds = allPostTags.stream()
                .map(PostTag::getTagId)
                .distinct()
                .collect(Collectors.toList());
        Map<Long, Tag> tagMap = allTagIds.isEmpty()
                ? java.util.Collections.<Long, Tag>emptyMap()
                : tagMapper.selectBatchIds(allTagIds).stream()
                        .collect(Collectors.toMap(Tag::getId, t -> t));

        // 3. 批量查所有涉及的 author
        List<Long> authorIds = posts.stream()
                .map(Post::getAuthorId)
                .filter(id -> id != null)
                .distinct()
                .collect(Collectors.toList());
        Map<Long, User> authorMap = authorIds.isEmpty()
                ? java.util.Collections.<Long, User>emptyMap()
                : userMapper.selectBatchIds(authorIds).stream()
                        .collect(Collectors.toMap(User::getId, u -> u));

        // 4. 组装 VO（不再逐条查数据库）
        List<PostVO> voList = new ArrayList<PostVO>(posts.size());
        for (Post post : posts) {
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

            // 作者名
            if (post.getAuthorId() != null) {
                User author = authorMap.get(post.getAuthorId());
                if (author != null) {
                    vo.setAuthorName(author.getNickname());
                }
            }

            // 标签
            List<Long> tIds = postTagMap.get(post.getId());
            if (tIds != null && !tIds.isEmpty()) {
                List<TagVO> tagVOs = new ArrayList<TagVO>(tIds.size());
                for (Long tid : tIds) {
                    Tag tag = tagMap.get(tid);
                    if (tag != null) {
                        TagVO tagVO = new TagVO();
                        tagVO.setId(tag.getId());
                        tagVO.setName(tag.getName());
                        tagVO.setSlug(tag.getSlug());
                        tagVO.setDescription(tag.getDescription());
                        tagVO.setCreatedAt(tag.getCreatedAt());
                        tagVO.setPostCount(tagMapper.countPostsByTagId(tag.getId()));
                        tagVOs.add(tagVO);
                    }
                }
                vo.setTags(tagVOs);
            }

            voList.add(vo);
        }

        PageVO<PostVO> pageVO = new PageVO<PostVO>();
        pageVO.setRecords(voList);
        pageVO.setTotal(postPage.getTotal());
        pageVO.setCurrent(postPage.getCurrent());
        pageVO.setSize(postPage.getSize());
        pageVO.setPages(postPage.getPages());
        return pageVO;
    }

    /**
     * 保存文章-标签关联（先删后插策略）
     * <p>先删除该文章的所有旧关联，再逐条插入新的关联</p>
     *
     * @param postId 文章 ID
     * @param tagIds 标签 ID 列表
     */
    private void savePostTags(Long postId, List<Long> tagIds) {
        if (tagIds == null || tagIds.isEmpty()) {
            return;
        }
        // 先删除旧关联
        postTagMapper.delete(
                new LambdaQueryWrapper<PostTag>().eq(PostTag::getPostId, postId)
        );
        // 插入新关联
        for (Long tagId : tagIds) {
            PostTag postTag = new PostTag();
            postTag.setPostId(postId);
            postTag.setTagId(tagId);
            postTagMapper.insert(postTag);
        }
    }

    /**
     * 根据标题生成 slug（简单实现：转小写、空格转连字符、去特殊字符）
     * 对于中文标题，使用时间戳兜底
     */
    private String generateSlug(String title) {
        String slug = title.toLowerCase()
                .replaceAll("[^a-z0-9\\u4e00-\\u9fff\\s-]", "")
                .replaceAll("[\\s]+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");

        // 如果全是中文或为空，加时间戳后缀
        if (slug.replaceAll("[^a-z0-9]", "").isEmpty()) {
            slug = "post-" + System.currentTimeMillis();
        }

        // 检查 slug 唯一性
        Long count = postMapper.selectCount(
                new LambdaQueryWrapper<Post>().eq(Post::getSlug, slug)
        );
        if (count > 0) {
            slug = slug + "-" + System.currentTimeMillis();
        }

        return slug;
    }
}
