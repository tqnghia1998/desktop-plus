import * as React from 'react'
import { DialogStackContext } from '../../ui/dialog/dialog'
import { AddExistingRepository } from '../../ui/add-repository/add-existing-repository'
import { ConfirmRemoveRepository } from '../../ui/remove-repository/confirm-remove-repository'
import { Repository } from '../../models/repository'
import type { Dispatcher } from '../../ui/dispatcher'
import { WebApplicationState, WebDispatcher } from './contracts'
import { getDesktopRepository } from './models'

export function DesktopRelocateRepositoryDialog(props: {
  readonly oldPath: string
  readonly dispatcher: WebDispatcher
  readonly onDismiss: () => void
}) {
  const desktopDispatcher = React.useMemo(
    () =>
      ({
        addRepositories: async (paths: ReadonlyArray<string>) => {
          const path = paths[0]
          if (!path) return []
          await props.dispatcher.relocateRepository(props.oldPath, path)
          return [getDesktopRepository(path)]
        },
        closeFoldout: () => Promise.resolve(),
        recordAddExistingRepository: () => undefined,
        selectRepository: (repository: Repository) =>
          props.dispatcher.selectRepository(repository.path),
        showPopup: () => Promise.resolve(),
      } as unknown as Dispatcher),
    [props.dispatcher, props.oldPath]
  )

  return (
    <DialogStackContext.Provider value={{ isTopMost: true }}>
      <AddExistingRepository
        dispatcher={desktopDispatcher}
        onDismissed={props.onDismiss}
      />
    </DialogStackContext.Provider>
  )
}

export function DesktopConfirmRemoveRepositoryDialog(props: {
  readonly repository: WebApplicationState['repositories'][number]
  readonly dispatcher: WebDispatcher
  readonly onDismiss: () => void
}) {
  const repository = React.useMemo(
    () => new Repository(props.repository.path, 0, null, false),
    [props.repository.path]
  )

  return (
    <DialogStackContext.Provider value={{ isTopMost: true }}>
      <ConfirmRemoveRepository
        onConfirmation={async (_repository, deleteRepoFromDisk) => {
          if (deleteRepoFromDisk)
            await props.dispatcher.deleteRepository(
              props.repository.path,
              'trash'
            )
          else props.dispatcher.removeRepository(props.repository.path)
        }}
        onDismissed={props.onDismiss}
        repository={repository}
      />
    </DialogStackContext.Provider>
  )
}
