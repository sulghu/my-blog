package com.blog.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.blog.common.BusinessException;
import com.blog.common.ResultCode;
import com.blog.dto.TagDTO;
import com.blog.entity.Tag;
import com.blog.mapper.TagMapper;
import com.blog.service.TagService;
import com.blog.utils.BeanConverter;
import com.blog.vo.TagVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 标签服务实现
 * <p>
 * 处理标签的 CRUD 操作，核心校验逻辑：
 * <ul>
 *   <li>创建时校验 name 和 slug 的全局唯一性</li>
 *   <li>更新时校验变更后的 name/slug 与其他标签不重复</li>
 *   <li>删除时检查是否有关联文章，有则拒绝删除</li>
 * </ul>
 * </p>
 */
@Service
@RequiredArgsConstructor
public class TagServiceImpl implements TagService {

    private final TagMapper tagMapper;
    private final BeanConverter beanConverter;

    /**
     * 查询所有标签（公开接口），按创建时间倒序
     */
    @Override
    public List<TagVO> listAll() {
        List<Tag> tags = tagMapper.selectList(
                new LambdaQueryWrapper<Tag>().orderByDesc(Tag::getCreatedAt)
        );
        return tags.stream().map(beanConverter::toTagVO).collect(Collectors.toList());
    }

    /**
     * 管理端查询所有标签（与 listAll 相同逻辑）
     */
    @Override
    public List<TagVO> list() {
        return listAll();
    }

    /**
     * 根据 ID 查询标签详情
     */
    @Override
    public TagVO getById(Long id) {
        Tag tag = tagMapper.selectById(id);
        if (tag == null) {
            throw new BusinessException(ResultCode.TAG_NOT_FOUND);
        }
        return beanConverter.toTagVO(tag);
    }

    /**
     * 创建标签（事务）
     * <p>校验 name 和 slug 的全局唯一性</p>
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long create(TagDTO dto) {
        // 校验 name 唯一
        Long nameCount = tagMapper.selectCount(
                new LambdaQueryWrapper<Tag>().eq(Tag::getName, dto.getName())
        );
        if (nameCount > 0) {
            throw new BusinessException(ResultCode.TAG_NAME_EXIST);
        }
        // 校验 slug 唯一
        Long slugCount = tagMapper.selectCount(
                new LambdaQueryWrapper<Tag>().eq(Tag::getSlug, dto.getSlug())
        );
        if (slugCount > 0) {
            throw new BusinessException(ResultCode.TAG_SLUG_EXIST);
        }

        Tag tag = new Tag();
        tag.setName(dto.getName());
        tag.setSlug(dto.getSlug());
        tag.setDescription(dto.getDescription() != null ? dto.getDescription() : "");

        tagMapper.insert(tag);
        return tag.getId();
    }

    /**
     * 更新标签（事务）
     * <p>增量更新，仅修改非 null 字段。name/slug 变更时排除自身后检查唯一性</p>
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void update(Long id, TagDTO dto) {
        Tag tag = tagMapper.selectById(id);
        if (tag == null) {
            throw new BusinessException(ResultCode.TAG_NOT_FOUND);
        }

        // 如果 name 变了，检查唯一性
        if (dto.getName() != null && !dto.getName().equals(tag.getName())) {
            Long nameCount = tagMapper.selectCount(
                    new LambdaQueryWrapper<Tag>()
                            .eq(Tag::getName, dto.getName())
                            .ne(Tag::getId, id)
            );
            if (nameCount > 0) {
                throw new BusinessException(ResultCode.TAG_NAME_EXIST);
            }
            tag.setName(dto.getName());
        }

        // 如果 slug 变了，检查唯一性
        if (dto.getSlug() != null && !dto.getSlug().equals(tag.getSlug())) {
            Long slugCount = tagMapper.selectCount(
                    new LambdaQueryWrapper<Tag>()
                            .eq(Tag::getSlug, dto.getSlug())
                            .ne(Tag::getId, id)
            );
            if (slugCount > 0) {
                throw new BusinessException(ResultCode.TAG_SLUG_EXIST);
            }
            tag.setSlug(dto.getSlug());
        }

        if (dto.getDescription() != null) {
            tag.setDescription(dto.getDescription());
        }

        tagMapper.updateById(tag);
    }

    /**
     * 删除标签（事务）
     * <p>如果标签下还有关联文章，拒绝删除并返回文章数量提示</p>
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Long id) {
        Tag tag = tagMapper.selectById(id);
        if (tag == null) {
            throw new BusinessException(ResultCode.TAG_NOT_FOUND);
        }

        // 检查是否有关联文章
        long postCount = tagMapper.countPostsByTagId(id);
        if (postCount > 0) {
            throw new BusinessException(400, "该标签下还有 " + postCount + " 篇文章，无法删除");
        }

        tagMapper.deleteById(id);
    }
}
